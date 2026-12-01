import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import { ExternalLink, Globe, Radio, X } from 'lucide-react';
import { useSmoothScroll } from '../hooks/useSmoothScroll.js';
import { fmtLat, fmtLng } from '../lib/format.js';
import FeedIcon from './ui/FeedIcon.jsx';

/**
 * FeedDetailsPanel
 * ------------------------------------------------------------------------------------------------
 * Unified slide-over sidebar for all public API map symbols (Seismic, Hazards, Aviation,
 * Banking/Markets, and ISS telemetry) with live metrics and external follow-up links.
 */
export default function FeedDetailsPanel({ item, resourceMeta, onClose, isMobile }) {
  return (
    <AnimatePresence>
      {item && (
        <Panel
          key={`feed-panel-${item.kind}-${item.id}`}
          item={item}
          meta={resourceMeta?.[item.resourceId]}
          onClose={onClose}
          isMobile={isMobile}
        />
      )}
    </AnimatePresence>
  );
}

function Panel({ item, meta, onClose, isMobile }) {
  const scrollRef = useRef(null);
  const drag = useDragControls();
  useSmoothScroll(scrollRef);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [item?.id]);

  if (!item) return null;

  const accent = item.color || '#00ff88';
  const isFallback = Boolean(meta?.isFallback);

  return (
    <motion.aside
      role="dialog"
      aria-label={`${item.title} feed details`}
      className={`linear-card hud-corners fixed z-30 flex flex-col overflow-hidden ${
        isMobile
          ? 'inset-x-0 bottom-0 h-[62dvh] rounded-t-2xl'
          : 'bottom-3 right-3 top-3 w-[min(460px,calc(100vw-1.5rem))] rounded-xl'
      }`}
      style={{ '--hud': accent }}
      initial={isMobile ? { y: '105%' } : { x: '108%', opacity: 0.4 }}
      animate={isMobile ? { y: 0 } : { x: 0, opacity: 1 }}
      exit={isMobile ? { y: '105%' } : { x: '108%', opacity: 0 }}
      transition={{ type: 'spring', stiffness: 150, damping: 24, mass: 0.9 }}
      drag={isMobile ? 'y' : false}
      dragControls={drag}
      dragListener={false}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 0.7 }}
      onDragEnd={(_, info) => {
        if (info.offset.y > 110 || info.velocity.y > 650) onClose();
      }}
    >
      {/* Header */}
      <header
        className="relative shrink-0 border-b border-white/15 px-5 pb-4 pt-4 bg-slate-950/85"
        onPointerDown={(e) => isMobile && drag.start(e)}
        style={{ touchAction: isMobile ? 'none' : undefined }}
      >
        {isMobile && <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25" />}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.28em]" style={{ color: accent }}>
              <FeedIcon name={item.icon} className="h-3.5 w-3.5 shrink-0" />
              <span>PUBLIC FEED // {item.kind.toUpperCase()}</span>
            </div>
            <h2 className="mt-1.5 font-display text-[20px] font-bold leading-snug text-white break-words">
              {item.title}
            </h2>
            {item.subtitle && (
              <p className="mt-0.5 text-[12px] text-white/60 font-mono">{item.subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label="Close feed details"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/20 text-white/75 transition-colors hover:border-white/40 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Coordinates & Feed Status */}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] tabular-nums">
          {typeof item.lat === 'number' && typeof item.lng === 'number' && (
            <span className="text-white/85">
              {fmtLat(item.lat)} <span className="text-white/30">/</span> {fmtLng(item.lng)}
            </span>
          )}
          {item.badge && (
            <span
              className="rounded border px-2 py-0.5 text-[10px] font-bold tracking-[0.16em]"
              style={{ borderColor: `${accent}66`, backgroundColor: `${accent}1A`, color: accent }}
            >
              {item.badge}
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[10px] tracking-[0.18em] ${
              isFallback
                ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
            }`}
          >
            <Radio className="h-2.5 w-2.5" />
            {isFallback ? 'CACHED / FALLBACK' : 'LIVE API'}
            {typeof meta?.latencyMs === 'number' && !isFallback ? ` · ${meta.latencyMs}ms` : ''}
          </span>
        </div>
      </header>

      {/* Scrollable Body */}
      <div ref={scrollRef} className="scroll-thin flex-1 space-y-5 overflow-y-auto px-5 py-4">
        {/* Description */}
        {item.description && (
          <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3 font-mono text-[11.5px] leading-relaxed text-white/75">
            {item.description}
          </div>
        )}

        {/* Telemetry & Metadata Grid */}
        {item.metrics?.length > 0 && (
          <section>
            <h3 className="mb-2.5 font-mono text-[10px] tracking-[0.25em] text-white/45">
              TELEMETRY &amp; METADATA
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {item.metrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-lg border border-white/10 bg-black/40 px-3 py-2.5"
                >
                  <div className="font-mono text-[9px] tracking-[0.2em] text-white/45">
                    {m.label}
                  </div>
                  <div
                    className="mt-1 font-mono text-[13px] font-bold truncate tabular-nums"
                    style={{ color: m.highlight ? accent : '#ffffff' }}
                    title={m.value}
                  >
                    {m.value}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Follow-Up External Links */}
        {item.links?.length > 0 && (
          <section>
            <h3 className="mb-2.5 font-mono text-[10px] tracking-[0.25em] text-white/45">
              FOLLOW-UP SOURCES &amp; LINKS
            </h3>
            <div className="space-y-2">
              {item.links.map((link) => (
                <a
                  key={link.url + link.label}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-lg border border-white/12 bg-white/[0.04] px-3.5 py-2.5 transition-all hover:border-neon/50 hover:bg-neon/10"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 font-mono text-[12px] font-semibold text-white group-hover:text-neon transition-colors">
                      <Globe className="h-3.5 w-3.5 shrink-0 text-white/50 group-hover:text-neon" />
                      <span className="truncate">{link.label}</span>
                    </div>
                    {link.description && (
                      <p className="mt-0.5 truncate font-mono text-[10px] text-white/45">
                        {link.description}
                      </p>
                    )}
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-white/40 group-hover:text-neon transition-colors" />
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </motion.aside>
  );
}
