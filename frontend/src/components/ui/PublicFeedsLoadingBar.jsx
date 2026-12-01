import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Radio, SkipForward } from 'lucide-react';

/**
 * Floating HUD loading bar shown over the globe while open public APIs are being fetched.
 * Public API markers wait on the map until all enabled feeds settle or the user clicks Skip.
 */
export default function PublicFeedsLoadingBar({ feedLoadState, onSkip }) {
  const { total, completed, pct, pendingNames, pendingDetails, feedsReady } = feedLoadState || {};
  const visible = Boolean(feedLoadState && !feedsReady && total > 0);
  const firstPending = pendingDetails?.[0];
  const currentPending = firstPending?.name || pendingNames?.[0] || 'Initializing streams...';
  const retryTag = firstPending
    ? firstPending.retryStatus === 'cooldown'
      ? `Cooldown 10s (Next: ${firstPending.attemptCount + 1}/3)`
      : firstPending.attemptCount > 1
        ? `Attempt ${firstPending.attemptCount}/3`
        : null
    : null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="public-feeds-loading"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3"
        >
          <div className="linear-card pointer-events-auto w-[min(460px,94vw)] rounded-xl border-neon/35 px-3.5 py-2.5 shadow-[0_0_24px_rgba(0,255,136,0.16)]">
            <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
              <div className="flex items-center gap-2 text-neon font-bold tracking-wider">
                <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                <span>SYNCING PUBLIC API FEEDS</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="tabular-nums text-zinc-200">
                  {completed}/{total} <span className="text-neon">({pct}%)</span>
                </span>
                {onSkip && (
                  <button
                    type="button"
                    onClick={onSkip}
                    className="glass-pill inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[9px] text-zinc-200 hover:border-neon/50 hover:text-neon transition-colors"
                    title="Display already-loaded public feeds immediately"
                  >
                    <SkipForward className="h-2.5 w-2.5" />
                    <span>SHOW AVAILABLE</span>
                  </button>
                )}
              </div>
            </div>

            {/* Progress track */}
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-neon shadow-neon transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>

            {/* Pending feed indicator */}
            <div className="mt-1.5 flex items-center justify-between gap-2 font-mono text-[9px] text-white/55">
              <span className="flex items-center gap-1.5 truncate">
                <Radio className="h-2.5 w-2.5 text-cyan-400 shrink-0" />
                <span className="truncate">Awaiting: {currentPending}</span>
                {retryTag && (
                  <span className="shrink-0 rounded bg-amber-500/20 px-1 py-0.2 text-[8px] text-amber-300">
                    {retryTag}
                  </span>
                )}
              </span>
              {pendingNames?.length > 1 && (
                <span className="shrink-0 text-white/40">+{pendingNames.length - 1} more</span>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
