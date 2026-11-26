import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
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

  // 4. Live data store: Record<resourceId, any>
  const [resourceData, setResourceData] = useState(() => {
    const initial = {};
    for (const res of OPEN_API_CATALOG) {
      if (typeof res.fallbackFn === 'function') {
        try {
          initial[res.id] = res.fallbackFn();
        } catch {}
      }
    }
    return initial;
  });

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

    // If Default Theme (All-Source Composite), enable all resources
    if (targetTheme.id === DEFAULT_MONITORING_THEME_ID) {
      setThemeStates(() => {
        const next = {};
        for (const t of MONITORING_THEMES) next[t.id] = true;
        return next;
      });
      for (const res of OPEN_API_CATALOG) {
        if (resourceStates[res.id]) {
          globalResourceManager.toggleResource(res.id, true);
        }
      }
    } else {
      // For domain themes, focus and enable ONLY resources belonging to this theme
      setThemeStates(() => {
        const next = {};
        for (const t of MONITORING_THEMES) {
          next[t.id] = (t.id === targetTheme.id || t.id === DEFAULT_MONITORING_THEME_ID);
        }
        return next;
      });
      for (const res of OPEN_API_CATALOG) {
        const isBelong = targetTheme.resourceIds.includes(res.id);
        const shouldEnable = isBelong && (resourceStates[res.id] ?? true);
        globalResourceManager.toggleResource(res.id, shouldEnable);
      }
    }
  }, [resourceStates]);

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

  const value = useMemo(() => ({
    activeThemeId,
    activeTheme: getMonitoringTheme(activeThemeId),
    themes: MONITORING_THEMES,
    catalog: OPEN_API_CATALOG,
    themeStates,
    resourceStates,
    resourceData,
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
