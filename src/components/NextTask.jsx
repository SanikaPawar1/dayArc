import { AnimatePresence, motion } from 'motion/react';
import { CATEGORIES } from '../utils/colors.js';
import { formatCountdown } from '../utils/time.js';

/**
 * Displays the earliest unfinished task scheduled after the real current time,
 * along with a live countdown ticking every second.
 */
export default function NextTask({ nextTask, nowDate, onToggleDone }) {
  const category = nextTask
    ? CATEGORIES[nextTask.category] ?? CATEGORIES.Personal
    : null;
  const countdown = nextTask ? formatCountdown(nextTask.time, nowDate) : '';

  return (
    <section
      aria-label="Next upcoming task"
      className="glass-panel rounded-2xl p-4 sm:p-5 h-full flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-white/75">
            Next task
          </h2>
          {nextTask && (
            <span className="text-xs font-semibold tabular-nums text-white/80">
              at {nextTask.time}
            </span>
          )}
        </div>

        <AnimatePresence mode="wait">
          {nextTask ? (
            <motion.div
              key={nextTask.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  style={{
                    backgroundColor: category.bgTint,
                    border: `1px solid ${category.borderTint}`,
                    color: '#f8fafc',
                  }}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  {nextTask.category}
                </span>
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-white leading-snug break-words">
                {nextTask.title}
              </h3>

              <div className="mt-4 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5">
                <p className="text-[11px] uppercase tracking-wider text-white/70">
                  Starts in
                </p>
                <p
                  className="text-2xl font-bold tabular-nums tracking-tight text-amber-200 mt-0.5"
                  aria-live="off"
                >
                  {countdown}
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty-next"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="py-3"
            >
              <p className="text-lg font-semibold text-white">
                All caught up for today!
              </p>
              <p className="mt-1 text-sm text-white/75 leading-relaxed">
                No unfinished tasks remain after the current time. Add a task if
                you want to plan the rest of your day.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {nextTask && (
        <button
          type="button"
          onClick={() => onToggleDone(nextTask.id)}
          className="mt-4 w-full rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-4 py-2 text-sm font-semibold text-white transition cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
        >
          Mark as done
        </button>
      )}
    </section>
  );
}
