import { useState, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMonitoringTheme } from '../../monitoring/MonitoringThemeContext.jsx';
import { DEFAULT_MONITORING_THEME_ID } from '../../monitoring/monitoringThemes.config.js';
import FeedIcon from './FeedIcon.jsx';

export default function ResourceControlsDrawer({ isOpen, onClose }) {
  const {
    activeThemeId,
    activeTheme,
    themes,
    catalog,
    themeStates,
    resourceStates,
    setActiveTheme,
    toggleTheme,
    toggleResource,
    isResourceActive,
  } = useMonitoringTheme();

  const [expandedThemeId, setExpandedThemeId] = useState(activeThemeId || DEFAULT_MONITORING_THEME_ID);
  const [selectedCategoryStack, setSelectedCategoryStack] = useState('ALL');

  if (!isOpen) return null;

  // Compute active counts
  const totalResources = catalog.length;
  const activeCount = catalog.filter((r) => isResourceActive(r.id)).length;

  const CATEGORY_STACKS = [
    { id: 'ALL', label: 'All Stacks', icon: 'globe' },
    { id: 'theme-space', label: 'Space', icon: 'satellite' },
    { id: 'theme-aviation', label: 'Aviation', icon: 'plane' },
    { id: 'theme-maritime', label: 'Maritime', icon: 'ship' },
    { id: 'theme-seismic', label: 'Seismic', icon: 'activity' },
    { id: 'theme-hazards', label: 'Weather', icon: 'wind' },
    { id: 'theme-finance', label: 'Banking/Crypto', icon: 'landmark' },
    { id: 'theme-signals', label: 'Signals', icon: 'radio' },
    { id: 'theme-spaceweather', label: 'Solar', icon: 'sun' },
  ];

  const filteredThemes = selectedCategoryStack === 'ALL'
    ? themes
    : themes.filter((t) => t.id === selectedCategoryStack || t.id === DEFAULT_MONITORING_THEME_ID);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-sm">
        {/* Backdrop dismiss */}
        <div className="absolute inset-0" onClick={onClose} />

        {/* Sliding Drawer */}
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 220 }}
          className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-white/15 bg-neutral-950/95 p-6 shadow-2xl backdrop-blur-md text-white overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <FeedIcon name="sliders" className="h-4 w-4 text-neon" />
                <h2 className="font-display text-base font-bold tracking-widest text-neon text-glow">
                  MONITORING FEEDS & THEMES
                </h2>
              </div>
              <p className="mt-1 font-mono text-[11px] text-white/50">
                Independent theme & API toggle controls with client-side load balancing
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-xs text-white/60 hover:border-white/30 hover:bg-white/10 hover:text-white transition-all"
            >
              ✕ CLOSE
            </button>
          </div>

          {/* Load Balancing Status Banner */}
          <div className="mt-4 rounded-lg border border-neon/30 bg-neon/10 p-3 font-mono text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-white/70">ACTIVE DATA FEEDS:</span>
              <span className="font-bold text-neon">{activeCount} / {totalResources} ONLINE</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-[10px] text-white/60">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>3D Horizon Culling (P·C ≥ 1.0)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                <span>FIFO Memory Caps (≤ 50 items)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                <span>Page Visibility Auto-Pause</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                <span>AbortController On Toggle-Off</span>
              </div>
            </div>
          </div>

          {/* Category Stacks Selector */}
          <div className="no-scrollbar mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 font-mono text-[10px]">
            {CATEGORY_STACKS.map((stack) => {
              const isStackActive = selectedCategoryStack === stack.id;
              return (
                <button
                  key={stack.id}
                  onClick={() => {
                    setSelectedCategoryStack(stack.id);
                    if (stack.id !== 'ALL') setExpandedThemeId(stack.id);
                  }}
                  className={`flex shrink-0 items-center gap-1 rounded-md px-2 py-1 transition-all ${
                    isStackActive
                      ? 'border border-neon/50 bg-neon/20 text-neon font-bold shadow-[0_0_8px_rgba(0,255,136,0.2)]'
                      : 'border border-white/10 bg-white/5 text-white/60 hover:border-white/25 hover:text-white'
                  }`}
                >
                  <FeedIcon name={stack.icon} className="h-3 w-3" />
                  <span>{stack.label}</span>
                </button>
              );
            })}
          </div>

          {/* Scrollable Themes & Resources List */}
          <div className="mt-3 flex-1 space-y-3 overflow-y-auto pr-1 scroll-thin">
            {filteredThemes.map((theme) => {
              const isDefaultTheme = theme.id === DEFAULT_MONITORING_THEME_ID;
              const isSelectedPreset = activeThemeId === theme.id;
              const isThemeMasterOn = themeStates[theme.id] ?? true;
              const isExpanded = expandedThemeId === theme.id;

              // Find resources belonging to this theme
              const themeResources = catalog.filter((r) =>
                isDefaultTheme ? true : r.themeId === theme.id
              );
              const themeActiveCount = themeResources.filter((r) => isResourceActive(r.id)).length;

              return (
                <div
                  key={theme.id}
                  className={`rounded-lg border transition-all ${
                    isSelectedPreset
                      ? 'border-neon/50 bg-white/[0.04]'
                      : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                  }`}
                >
                  {/* Theme Header Row */}
                  <div className="flex items-center justify-between p-3">
                    <div
                      className="flex flex-1 items-center gap-2.5 cursor-pointer"
                      onClick={() => setExpandedThemeId(isExpanded ? null : theme.id)}
                    >
                      <FeedIcon name={theme.icon} className="h-4 w-4 text-neon shrink-0" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display text-xs font-bold text-white tracking-wider">
                            {theme.name}
                          </span>
                          <span
                            className="rounded px-1.5 py-0.2 font-mono text-[9px] font-bold tracking-wider"
                            style={{ backgroundColor: `${theme.color}25`, color: theme.color }}
                          >
                            {theme.badge}
                          </span>
                          {isSelectedPreset && (
                            <span className="rounded bg-neon/20 px-1 font-mono text-[9px] text-neon font-semibold">
                              ACTIVE PRESET
                            </span>
                          )}
                        </div>
                        <p className="line-clamp-1 text-[11px] text-white/50">{theme.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pl-2">
                      {/* Select as active preset button */}
                      <button
                        onClick={() => setActiveTheme(theme.id)}
                        className={`rounded px-2 py-1 font-mono text-[10px] transition-all ${
                          isSelectedPreset
                            ? 'border border-neon/40 bg-neon/20 text-neon font-bold'
                            : 'border border-white/15 bg-white/5 text-white/60 hover:text-white hover:border-white/30'
                        }`}
                        title="Set as active monitoring focus"
                      >
                        {isSelectedPreset ? 'SELECTED' : 'SELECT'}
                      </button>

                      {/* Theme Master On/Off Switch */}
                      <button
                        onClick={() => toggleTheme(theme.id, !isThemeMasterOn)}
                        className={`rounded px-2 py-1 font-mono text-[10px] font-bold transition-all ${
                          isThemeMasterOn
                            ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                            : 'border border-rose-500/40 bg-rose-500/20 text-rose-300'
                        }`}
                        title="Master theme toggle (drops all active requests when OFF)"
                      >
                        {isThemeMasterOn ? 'ON' : 'OFF'}
                      </button>

                      {/* Expand / Collapse Chevron */}
                      <button
                        onClick={() => setExpandedThemeId(isExpanded ? null : theme.id)}
                        className="p-1 font-mono text-xs text-white/40 hover:text-white"
                      >
                        {isExpanded ? '▲' : '▼'}
                      </button>
                    </div>
                  </div>

                  {/* Accordion Body: Granular API Resources */}
                  {isExpanded && (
                    <div className="border-t border-white/10 bg-black/40 p-3 space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-mono text-white/40 pb-1">
                        <span>CONSTITUENT API RESOURCES ({themeActiveCount}/{themeResources.length} ACTIVE)</span>
                        <span>IMMEDIATE ABORT ON OFF</span>
                      </div>

                      {themeResources.map((res) => {
                        const isResActive = isResourceActive(res.id);
                        const isResEnabled = resourceStates[res.id] ?? false;

                        return (
                          <div
                            key={res.id}
                            className={`flex items-center justify-between rounded border p-2 text-xs transition-all ${
                              isResActive
                                ? 'border-white/15 bg-white/[0.03]'
                                : 'border-white/5 bg-black/60 opacity-60'
                            }`}
                          >
                            <div className="flex-1 pr-3">
                              <div className="flex items-center gap-2">
                                <span className={`h-1.5 w-1.5 rounded-full ${isResActive ? 'bg-neon shadow-neon' : 'bg-white/20'}`} />
                                <span className="font-mono text-[11px] font-medium text-white">{res.name}</span>
                                <span className="rounded bg-white/10 px-1 py-0.5 font-mono text-[9px] text-white/60">
                                  {res.category}
                                </span>
                              </div>
                              <p className="mt-0.5 font-mono text-[10px] text-white/40 line-clamp-1">
                                {res.endpoint ? res.endpoint : 'Kinematic Local Model'} • {Math.round(res.intervalMs / 1000)}s poll
                              </p>
                            </div>

                            {/* Resource-Level Independent Switch */}
                            <button
                              onClick={() => toggleResource(res.id, !isResEnabled)}
                              className={`rounded px-2.5 py-1 font-mono text-[10px] font-bold transition-all ${
                                isResEnabled
                                  ? 'border border-neon/50 bg-neon/20 text-neon'
                                  : 'border border-white/20 bg-white/5 text-white/40 hover:text-white'
                              }`}
                            >
                              {isResEnabled ? 'ACTIVE' : 'MUTED'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="mt-4 border-t border-white/10 pt-3 flex items-center justify-between font-mono text-[10px] text-white/40">
            <span>Client Load Balancer Active</span>
            <button
              onClick={() => {
                // Reset all to default theme and enable all
                setActiveTheme(DEFAULT_MONITORING_THEME_ID);
                for (const t of themes) toggleTheme(t.id, true);
                for (const r of catalog) toggleResource(r.id, true);
              }}
              className="text-neon hover:underline"
            >
              RESTORE ALL FEEDS
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
