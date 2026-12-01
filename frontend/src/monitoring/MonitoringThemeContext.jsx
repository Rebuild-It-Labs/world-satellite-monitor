import { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { MONITORING_THEMES, DEFAULT_MONITORING_THEME_ID, getMonitoringTheme } from './monitoringThemes.config.js';
import { OPEN_API_CATALOG } from './openApiCatalog.js';
import { globalResourceManager } from '../lib/resourceManager.js';

const MonitoringThemeContext = createContext(null);

export function MonitoringThemeProvider({ children }) {
  // 1. Active Thematic Preset
  const [activeThemeId, setActiveThemeId] = useState(() => {
    try {
      return localStorage.getItem('WSM_ACTIVE_MONITORING_THEME') || DEFAULT_MONITORING_THEME_ID;
    } catch {
      return DEFAULT_MONITORING_THEME_ID;
    }
  });

  // 2. Theme-level master toggles: Record<themeId, boolean>
  const [themeStates, setThemeStates] = useState(() => {
    const initial = {};
    for (const theme of MONITORING_THEMES) {
      initial[theme.id] = true;
    }
    return initial;
  });

  // 3. Resource-level granular toggles: Record<resourceId, boolean>
  const [resourceStates, setResourceStates] = useState(() => {
    const initial = {};
    for (const res of OPEN_API_CATALOG) {
      initial[res.id] = res.enabledByDefault ?? true;
    }
    return initial;
  });

  // 4. Live data store: Record<resourceId, any> (populated only as feeds settle)
  const [resourceData, setResourceData] = useState({});
  const [resourceMeta, setResourceMeta] = useState({});
  const [resourceStatus, setResourceStatus] = useState({});
  const [loadingSkipped, setLoadingSkipped] = useState(false);

  const resourceStatesRef = useRef(resourceStates);
  resourceStatesRef.current = resourceStates;
  const themeStatesRef = useRef(themeStates);
  themeStatesRef.current = themeStates;

  // 5. Initialize and register all catalog resources in globalResourceManager
  useEffect(() => {
    // Register resources in lifecycle manager
    for (const res of OPEN_API_CATALOG) {
      const stream = globalResourceManager.registerResource({
        id: res.id,
        themeId: res.themeId,
        name: res.name,
        type: (res.fetchFn || res.endpoint) ? 'HTTP_POLL' : 'STATIC_MODEL',
        endpoint: res.endpoint,
        intervalMs: res.intervalMs,
        retryTimeoutsMs: res.retryTimeoutsMs || [6000, 12000, 18000],
        retryCooldownMs: res.retryCooldownMs ?? 10000,
        maxBufferItems: res.maxBufferItems,
        enabledByDefault: res.enabledByDefault,
        fetchFn: res.fetchFn,
        fallbackFn: res.fallbackFn,
      });

      // Subscribe to updates
      stream.subscribe((items, latest) => {
        setResourceData((prev) => ({
          ...prev,
          [res.id]: latest?.data || items[0]?.data || null,
        }));
        setResourceMeta((prev) => ({
          ...prev,
          [res.id]: {
            settled: true,
            isFallback: Boolean(latest?.isFallback),
            latencyMs: latest?.latencyMs ?? null,
            updatedAt: latest?.timestamp ?? Date.now(),
          },
        }));
      });

      stream.subscribeStatus((statusSnap) => {
        setResourceStatus((prev) => ({
          ...prev,
          [res.id]: statusSnap,
        }));
      });
    }

    // Attach document visibility listener for auto-pause when tab is hidden
    const cleanupVisibility = globalResourceManager.setupVisibilityListener();

    // Start all enabled streams on boot
    for (const res of OPEN_API_CATALOG) {
      if (resourceStates[res.id] && themeStates[res.themeId]) {
        const stream = globalResourceManager.getResource(res.id);
        if (stream) {
          stream.start();
        }
      }
    }

    return () => {
      cleanupVisibility();
      globalResourceManager.stopAll();
    };
  }, []);

  // Set active theme and switch theme scope
  const setActiveTheme = useCallback((themeId) => {
    const targetTheme = getMonitoringTheme(themeId);
    if (!targetTheme) return;

    setActiveThemeId(targetTheme.id);
    try {
      localStorage.setItem('WSM_ACTIVE_MONITORING_THEME', targetTheme.id);
    } catch {}

    // If Default Theme (All-Source Composite), enable all active resources
    if (targetTheme.id === DEFAULT_MONITORING_THEME_ID) {
      setThemeStates(() => {
        const next = {};
        for (const t of MONITORING_THEMES) next[t.id] = true;
        return next;
      });
      const curRes = resourceStatesRef.current;
      for (const res of OPEN_API_CATALOG) {
        if (curRes[res.id]) {
          globalResourceManager.toggleResource(res.id, true);
        }
      }
    } else {
      // For domain themes, focus and enable resources belonging to this theme
      setThemeStates(() => {
        const next = {};
        for (const t of MONITORING_THEMES) {
          next[t.id] = (t.id === targetTheme.id || t.id === DEFAULT_MONITORING_THEME_ID);
        }
        return next;
      });
      setResourceStates((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const res of OPEN_API_CATALOG) {
          if (targetTheme.resourceIds.includes(res.id) && !next[res.id]) {
            next[res.id] = true;
            changed = true;
          }
        }
        return changed ? next : prev;
      });
      for (const res of OPEN_API_CATALOG) {
        const isBelong = targetTheme.resourceIds.includes(res.id);
        globalResourceManager.toggleResource(res.id, isBelong);
      }
    }
  }, []);

  // Master toggle for a theme
  const toggleTheme = useCallback((themeId, enabled) => {
    setThemeStates((prev) => ({
      ...prev,
      [themeId]: enabled,
    }));

    if (themeId === DEFAULT_MONITORING_THEME_ID) {
      // Toggling default theme toggles all
      for (const res of OPEN_API_CATALOG) {
        globalResourceManager.toggleResource(res.id, enabled && resourceStates[res.id]);
      }
    } else {
      const theme = getMonitoringTheme(themeId);
      if (theme && theme.resourceIds) {
        for (const resId of theme.resourceIds) {
          const shouldEnable = enabled && (resourceStates[resId] ?? true);
          globalResourceManager.toggleResource(resId, shouldEnable);
        }
      }
    }
  }, [resourceStates]);

  // Granular toggle for an individual resource
  const toggleResource = useCallback((resourceId, enabled) => {
    setResourceStates((prev) => ({
      ...prev,
      [resourceId]: enabled,
    }));

    const catalogItem = OPEN_API_CATALOG.find((r) => r.id === resourceId);
    const parentThemeActive = catalogItem ? (themeStates[catalogItem.themeId] ?? true) : true;
    const shouldEnable = enabled && parentThemeActive;

    globalResourceManager.toggleResource(resourceId, shouldEnable);

    // If disabled, immediately clear its cached live data to reflect in UI
    if (!enabled) {
      setResourceData((prev) => {
        const next = { ...prev };
        delete next[resourceId];
        return next;
      });
    }
  }, [themeStates]);

  // Helper: check if an individual resource is currently active
  const isResourceActive = useCallback((resourceId) => {
    const catalogItem = OPEN_API_CATALOG.find((r) => r.id === resourceId);
    if (!catalogItem) return false;
    const isResourceEnabled = resourceStates[resourceId] ?? false;
    const isThemeEnabled = themeStates[catalogItem.themeId] ?? true;
    return isResourceEnabled && isThemeEnabled;
  }, [resourceStates, themeStates]);

  // Helper: check if a theme is active
  const isThemeActive = useCallback((themeId) => {
    return themeStates[themeId] ?? true;
  }, [themeStates]);

  const skipFeedLoading = useCallback(() => {
    setLoadingSkipped(true);
  }, []);

  const feedLoadState = useMemo(() => {
    const enabledResources = OPEN_API_CATALOG.filter(
      (res) => (resourceStates[res.id] ?? false) && (themeStates[res.themeId] ?? true)
    );
    const total = enabledResources.length;
    const pending = enabledResources.filter((res) => !resourceMeta[res.id]?.settled);
    const completed = total - pending.length;
    const pct = total === 0 ? 100 : Math.min(100, Math.round((completed / total) * 100));
    const feedsReady = total === 0 || completed >= total || loadingSkipped;

    const pendingDetails = pending.map((r) => {
      const st = resourceStatus[r.id];
      return {
        id: r.id,
        name: r.name,
        attemptCount: st?.attemptCount || 1,
        maxAttempts: st?.maxAttempts || 3,
        retryStatus: st?.retryStatus || 'fetching',
      };
    });

    return {
      total,
      completed,
      pct,
      pendingNames: pending.map((r) => r.name),
      pendingDetails,
      skipped: loadingSkipped,
      feedsReady,
    };
  }, [resourceStates, themeStates, resourceMeta, resourceStatus, loadingSkipped]);

  const value = useMemo(() => ({
    activeThemeId,
    activeTheme: getMonitoringTheme(activeThemeId),
    themes: MONITORING_THEMES,
    catalog: OPEN_API_CATALOG,
    themeStates,
    resourceStates,
    resourceData,
    resourceMeta,
    feedLoadState,
    skipFeedLoading,
    setActiveTheme,
    toggleTheme,
    toggleResource,
    isResourceActive,
    isThemeActive,
    resourceManager: globalResourceManager,
  }), [
    activeThemeId,
    themeStates,
    resourceStates,
    resourceData,
    resourceMeta,
    feedLoadState,
    skipFeedLoading,
    setActiveTheme,
    toggleTheme,
    toggleResource,
    isResourceActive,
    isThemeActive,
  ]);

  return (
    <MonitoringThemeContext.Provider value={value}>
      {children}
    </MonitoringThemeContext.Provider>
  );
}

export function useMonitoringTheme() {
  const ctx = useContext(MonitoringThemeContext);
  if (!ctx) {
    throw new Error('useMonitoringTheme must be used within a MonitoringThemeProvider');
  }
  return ctx;
}
