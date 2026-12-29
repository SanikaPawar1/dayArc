import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CATEGORIES, CATEGORY_NAMES } from '../utils/colors.js';
import { dateToMinutes, minutesToTimeString, timeStringToMinutes } from '../utils/time.js';

const MAX_TITLE_LENGTH = 40;

/**
 * Returns a convenient default time (current time rounded up to the next 15 minutes).
 */
function getSuggestedTime() {
  const nowMinutes = dateToMinutes(new Date());
  const rounded = Math.ceil((nowMinutes + 1) / 15) * 15;
  return minutesToTimeString(rounded >= 1440 ? 1439 : rounded);
}

/**
 * Accessible modal form for adding a new task or editing an existing one.
 * Pressing Escape or clicking outside closes the dialog.
 */
export default function TaskForm({ initialTask, onSave, onClose }) {
  const isEditing = Boolean(initialTask);

  const [title, setTitle] = useState(initialTask ? initialTask.title : '');
  const [time, setTime] = useState(initialTask ? initialTask.time : getSuggestedTime());
  const [category, setCategory] = useState(initialTask ? initialTask.category : 'Study');
  const [errors, setErrors] = useState({});

  const titleInputRef = useRef(null);

  // Focus the title field when opened, restore focus on close, and close on Escape.
  useEffect(() => {
    const previousFocus = document.activeElement;
    titleInputRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus();
      }
    };
  }, [onClose]);

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    const nextErrors = {};

    if (!trimmedTitle) {
      nextErrors.title = 'Please enter a short task title.';
    } else if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      nextErrors.title = `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`;
    }

    if (!time || timeStringToMinutes(time) === null) {
      nextErrors.time = 'Please choose a valid time (HH:MM).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      title: trimmedTitle,
      time,
      category,
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-heading"
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className="w-full max-w-md rounded-2xl border border-white/25 bg-[#0f172a]/95 p-5 sm:p-6 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 id="task-form-heading" className="text-lg font-bold text-white">
            {isEditing ? 'Edit task' : 'Add task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task form"
            className="rounded-lg px-2 py-1 text-sm text-white/75 hover:bg-white/15 hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Task title */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="task-title-input" className="text-sm font-medium text-white/90">
                Title <span className="text-rose-300">*</span>
              </label>
              <span
                className={`text-xs tabular-nums ${
                  title.length >= MAX_TITLE_LENGTH ? 'text-amber-300' : 'text-white/60'
                }`}
              >
                {title.length} / {MAX_TITLE_LENGTH}
              </span>
            </div>
            <input
              ref={titleInputRef}
              id="task-title-input"
              type="text"
              maxLength={MAX_TITLE_LENGTH}
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (errors.title) {
                  setErrors((prev) => ({ ...prev, title: '' }));
                }
              }}
              placeholder="e.g. Finish React assignment"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'task-title-error' : undefined}
              className="w-full rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-300/40"
            />
            {errors.title && (
              <p id="task-title-error" role="alert" className="mt-1.5 text-xs text-rose-300">
                {errors.title}
              </p>
            )}
          </div>

          {/* Task time */}
          <div>
            <label
              htmlFor="task-time-input"
              className="block text-sm font-medium text-white/90 mb-1.5"
            >
              Time <span className="text-rose-300">*</span>
            </label>
            <input
              id="task-time-input"
              type="time"
              value={time}
              onChange={(event) => {
                setTime(event.target.value);
                if (errors.time) {
                  setErrors((prev) => ({ ...prev, time: '' }));
                }
              }}
              aria-invalid={Boolean(errors.time)}
              aria-describedby={errors.time ? 'task-time-error' : undefined}
              className="w-full rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm text-white tabular-nums focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-300/40 [color-scheme:dark]"
            />
            {errors.time && (
              <p id="task-time-error" role="alert" className="mt-1.5 text-xs text-rose-300">
                {errors.time}
              </p>
            )}
          </div>

          {/* Category picker */}
          <fieldset>
            <legend className="text-sm font-medium text-white/90 mb-2">
              Category
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORY_NAMES.map((name) => {
                const info = CATEGORIES[name];
                const isActive = category === name;

                return (
                  <label
                    key={name}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium cursor-pointer transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-white ${
                      isActive
                        ? 'text-white'
                        : 'border-white/20 bg-white/5 text-white/80 hover:bg-white/10'
                    }`}
                    style={
                      isActive
                        ? {
                            backgroundColor: info.bgTint,
                            borderColor: info.borderTint,
                          }
                        : undefined
                    }
                  >
                    <input
                      type="radio"
                      name="task-category"
                      value={name}
                      checked={isActive}
                      onChange={() => setCategory(name)}
                      className="sr-only"
                    />
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: info.color }}
                      aria-hidden="true"
                    />
                    <span>{info.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Form buttons */}
          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-4 py-2 text-sm font-semibold text-white transition cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-white hover:bg-amber-100 px-5 py-2 text-sm font-semibold text-slate-900 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
            >
              {isEditing ? 'Save changes' : 'Add task'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
