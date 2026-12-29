import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import Sky from './components/Sky.jsx';
import Arc from './components/Arc.jsx';
import TimeSlider from './components/TimeSlider.jsx';
import NextTask from './components/NextTask.jsx';
import TaskList from './components/TaskList.jsx';
import TaskForm from './components/TaskForm.jsx';
import { loadTasks, saveTasks } from './utils/storage.js';
import {
  dateToMinutes,
  formatDisplayDate,
  formatLiveClock,
  getNextTask,
  getTodayKey,
} from './utils/time.js';

/**
 * Main DayArc component.
 * Connects the live clock, sky preview slider, SVG arc, and daily task list.
 */
export default function App() {
  const [nowDate, setNowDate] = useState(() => new Date());
  // null means "follow the real clock"; a number (0..1439) previews that time.
  const [previewMinutes, setPreviewMinutes] = useState(null);
  const [allTasks, setAllTasks] = useState(() => loadTasks());
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [storageWarning, setStorageWarning] = useState(false);

  // Update the live clock every second so the countdown stays accurate.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowDate(new Date());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  // Save tasks safely to localStorage whenever the list changes.
  useEffect(() => {
    const saved = saveTasks(allTasks);
    setStorageWarning(!saved);
  }, [allTasks]);

  // Allow Escape to close the selected dot details card when the form is closed.
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isFormOpen && selectedTaskId) {
        setSelectedTaskId(null);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFormOpen, selectedTaskId]);

  const todayKey = getTodayKey(nowDate);
  const realMinutes = dateToMinutes(nowDate);
  const isPreviewing = previewMinutes !== null;
  const displayMinutes = isPreviewing ? previewMinutes : realMinutes;

  // Show only today's tasks, while preserving tasks from other dates in storage.
  const todayTasks = useMemo(
    () => allTasks.filter((task) => task.date === todayKey),
    [allTasks, todayKey]
  );

  // Next task always uses the REAL current time, never the preview slider.
  const nextTask = useMemo(
    () => getNextTask(todayTasks, nowDate),
    [todayTasks, nowDate]
  );

  function handleOpenAddForm() {
    setEditingTask(null);
    setIsFormOpen(true);
  }

  function handleOpenEditForm(task) {
    setEditingTask(task);
    setIsFormOpen(true);
  }

  function handleCloseForm() {
    setIsFormOpen(false);
    setEditingTask(null);
  }

  function handleSaveTask(values) {
    if (editingTask) {
      setAllTasks((prev) =>
        prev.map((task) =>
          task.id === editingTask.id ? { ...task, ...values } : task
        )
      );
    } else {
      const newTask = {
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: values.title,
        time: values.time,
        category: values.category,
        date: todayKey,
        done: false,
      };
      setAllTasks((prev) => [...prev, newTask]);
    }

    handleCloseForm();
  }

  function handleToggleDone(taskId) {
    setAllTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, done: !task.done } : task
      )
    );
  }

  function handleDeleteTask(taskId) {
    setAllTasks((prev) => prev.filter((task) => task.id !== taskId));
    if (selectedTaskId === taskId) {
      setSelectedTaskId(null);
    }
  }

  return (
    <div className="relative min-h-screen text-white">
      {/* Full-screen living sky behind everything */}
      <Sky displayMinutes={displayMinutes} />

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 pt-4 pb-10 sm:pt-6 space-y-5">
        {/* Header: app name, today's date, live clock, and Add task button */}
        <header className="glass-panel rounded-2xl px-4 py-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <span
                className="inline-block h-3 w-3 rounded-full bg-amber-300 shadow-[0_0_12px_rgba(252,211,77,0.9)]"
                aria-hidden="true"
              />
              DayArc
            </h1>
            <p className="text-xs sm:text-sm text-white/80 mt-0.5">
              {formatDisplayDate(nowDate)}
            </p>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <time
              dateTime={nowDate.toISOString()}
              className="text-base sm:text-xl font-bold tabular-nums tracking-tight text-white"
              aria-label={`Current time ${formatLiveClock(nowDate)}`}
            >
              {formatLiveClock(nowDate)}
            </time>
            <button
              type="button"
              onClick={handleOpenAddForm}
              className="rounded-xl bg-white text-slate-900 hover:bg-amber-100 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold shadow transition cursor-pointer focus-visible:outline-2 focus-visible:outline-white whitespace-nowrap"
            >
              + Add task
            </button>
          </div>
        </header>

        {/* Warning only shown if browser storage is blocked or full */}
        {storageWarning && (
          <div
            role="alert"
            className="rounded-xl border border-amber-300/60 bg-amber-950/75 px-4 py-2.5 text-xs sm:text-sm text-amber-100"
          >
            Your browser could not save changes to localStorage. Tasks will stay
            for this session only.
          </div>
        )}

        {/* Living SVG sky arc with sun/moon and task dots */}
        <main className="space-y-5">
          <Arc
            tasks={todayTasks}
            displayMinutes={displayMinutes}
            selectedTaskId={selectedTaskId}
            onSelectTask={setSelectedTaskId}
            onToggleDone={handleToggleDone}
            onEditTask={handleOpenEditForm}
            onDeleteTask={handleDeleteTask}
          />

          {/* Time slider to preview any hour of the day */}
          <TimeSlider
            displayMinutes={displayMinutes}
            isPreviewing={isPreviewing}
            onChangeMinutes={setPreviewMinutes}
            onResetNow={() => setPreviewMinutes(null)}
          />

          {/* Cards grid: Next task + full sorted task list */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.45fr] gap-5 items-start">
            <NextTask
              nextTask={nextTask}
              nowDate={nowDate}
              onToggleDone={handleToggleDone}
            />

            <TaskList
              tasks={todayTasks}
              selectedTaskId={selectedTaskId}
              onToggleDone={handleToggleDone}
              onEditTask={handleOpenEditForm}
              onDeleteTask={handleDeleteTask}
              onSelectTask={setSelectedTaskId}
              onOpenAddForm={handleOpenAddForm}
            />
          </div>
        </main>
      </div>

      {/* Add / Edit task modal */}
      <AnimatePresence>
        {isFormOpen && (
          <TaskForm
            initialTask={editingTask}
            onSave={handleSaveTask}
            onClose={handleCloseForm}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
