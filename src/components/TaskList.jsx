import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CATEGORIES } from '../utils/colors.js';
import { sortTasksByTime } from '../utils/time.js';

/**
 * Displays today's task list sorted by time, a completion progress bar,
 * and controls to mark done/undo, edit, or delete (with confirm & cancel).
 */
export default function TaskList({
  tasks,
  selectedTaskId,
  onToggleDone,
  onEditTask,
  onDeleteTask,
  onSelectTask,
  onOpenAddForm,
}) {
  // Stores the id of the task waiting for delete confirmation.
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const sortedTasks = sortTasksByTime(tasks);
  const totalCount = sortedTasks.length;
  const doneCount = sortedTasks.filter((task) => task.done).length;
  const progressPercent = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

  return (
    <section
      aria-label="Today's tasks"
      className="glass-panel rounded-2xl p-4 sm:p-5 w-full"
    >
      {/* Header with progress text */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-white/75">
          Today&apos;s tasks
        </h2>
        <span className="text-sm font-semibold tabular-nums text-white">
          {doneCount} of {totalCount} done
        </span>
      </div>

      {/* Smooth progress bar */}
      <div
        className="h-2 w-full rounded-full bg-white/15 overflow-hidden mb-4"
        role="progressbar"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${doneCount} of ${totalCount} tasks completed`}
      >
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-amber-300 via-emerald-300 to-sky-300"
          initial={false}
          animate={{ width: `${progressPercent}%` }}
          transition={{ type: 'spring', stiffness: 180, damping: 24 }}
        />
      </div>

      {/* Friendly empty state */}
      {totalCount === 0 ? (
        <div className="rounded-xl border border-dashed border-white/25 bg-white/5 px-4 py-8 text-center">
          <p className="text-base font-semibold text-white">
            Your sky is clear today
          </p>
          <p className="mt-1 text-sm text-white/75">
            Add your first task to place a glowing dot on the arc.
          </p>
          <button
            type="button"
            onClick={onOpenAddForm}
            className="mt-4 rounded-xl bg-white text-slate-900 hover:bg-amber-100 px-4 py-2 text-sm font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          >
            + Add task
          </button>
        </div>
      ) : (
        <ul className="space-y-2.5">
          <AnimatePresence initial={false}>
            {sortedTasks.map((task) => {
              const category = CATEGORIES[task.category] ?? CATEGORIES.Personal;
              const isConfirming = confirmDeleteId === task.id;
              const isSelected = selectedTaskId === task.id;

              return (
                <motion.li
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.2 }}
                  className={`rounded-xl border p-3 transition ${
                    isSelected
                      ? 'bg-white/18 border-white/50'
                      : 'bg-white/8 hover:bg-white/12 border-white/15'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Done / Undo toggle button */}
                    <button
                      type="button"
                      onClick={() => onToggleDone(task.id)}
                      aria-label={
                        task.done
                          ? `Undo completed status for ${task.title}`
                          : `Mark ${task.title} as done`
                      }
                      aria-pressed={task.done}
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition cursor-pointer focus-visible:outline-2 focus-visible:outline-white ${
                        task.done
                          ? 'bg-amber-300 border-amber-200 text-slate-900'
                          : 'border-white/55 bg-transparent hover:border-white text-transparent'
                      }`}
                    >
                      {task.done && (
                        <motion.span
                          key="star-icon"
                          initial={{ scale: 0.3, rotate: -45 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: 'spring', stiffness: 360, damping: 16 }}
                          className="text-xs leading-none font-bold"
                          aria-hidden="true"
                        >
                          ★
                        </motion.span>
                      )}
                    </button>

                    {/* Task info */}
                    <button
                      type="button"
                      onClick={() => onSelectTask(isSelected ? null : task.id)}
                      className="min-w-0 flex-1 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-white rounded-md"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold tabular-nums text-white/90">
                          {task.time}
                        </span>
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
                          style={{
                            backgroundColor: category.bgTint,
                            border: `1px solid ${category.borderTint}`,
                            color: '#f8fafc',
                          }}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: category.color }}
                          />
                          {task.category}
                        </span>
                      </div>
                      <p
                        className={`mt-1 text-sm font-semibold break-words ${
                          task.done ? 'line-through text-white/60' : 'text-white'
                        }`}
                      >
                        {task.title}
                      </p>
                    </button>
                  </div>

                  {/* Row actions (switch cleanly to Confirm / Cancel on delete) */}
                  <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
                    {isConfirming ? (
                      <>
                        <span className="text-xs text-rose-200 mr-auto">
                          Delete this task?
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteTask(task.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-lg bg-rose-500 hover:bg-rose-400 px-3 py-1 text-xs font-semibold text-white transition cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 px-3 py-1 text-xs font-semibold text-white transition cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onToggleDone(task.id)}
                          className="rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 px-2.5 py-1 text-xs font-medium text-white transition cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                        >
                          {task.done ? 'Undo' : 'Done'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            onEditTask(task);
                          }}
                          className="rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 px-2.5 py-1 text-xs font-medium text-white transition cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(task.id)}
                          className="rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-300/35 px-2.5 py-1 text-xs font-medium text-rose-100 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}
