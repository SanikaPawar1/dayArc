// Safe localStorage helpers with try/catch and data validation.
import { CATEGORY_NAMES } from './colors.js';
import { getTodayKey, timeStringToMinutes } from './time.js';

const TASKS_KEY = 'dayarc_tasks_v1';
const SEEDED_KEY = 'dayarc_seeded_v1';

/**
 * Builds 4 starter sample tasks dated for today.
 * Includes both daytime and nighttime tasks so both arcs look alive on first visit.
 */
function createSampleTasks(todayKey) {
  return [
    {
      id: 'sample-health-1',
      title: 'Morning walk & stretch',
      time: '07:30',
      category: 'Health',
      date: todayKey,
      done: false,
    },
    {
      id: 'sample-study-2',
      title: 'Review React hooks notes',
      time: '10:00',
      category: 'Study',
      date: todayKey,
      done: true,
    },
    {
      id: 'sample-work-3',
      title: 'Polish DayArc UI layout',
      time: '14:30',
      category: 'Work',
      date: todayKey,
      done: false,
    },
    {
      id: 'sample-personal-4',
      title: 'Evening reading & journal',
      time: '21:15',
      category: 'Personal',
      date: todayKey,
      done: false,
    },
  ];
}

/**
 * Validates a single task object loaded from localStorage.
 * Returns null if anything looks broken or missing.
 */
function cleanTask(item) {
  if (!item || typeof item !== 'object') {
    return null;
  }

  const title = typeof item.title === 'string' ? item.title.trim().slice(0, 40) : '';
  const time = typeof item.time === 'string' ? item.time.trim() : '';
  const category = CATEGORY_NAMES.includes(item.category)
    ? item.category
    : 'Personal';
  const date = typeof item.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date)
    ? item.date
    : getTodayKey();
  const id = typeof item.id === 'string' && item.id.trim().length > 0
    ? item.id
    : `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  if (!title || timeStringToMinutes(time) === null) {
    return null;
  }

  return {
    id,
    title,
    time,
    category,
    date,
    done: Boolean(item.done),
  };
}

/**
 * Loads tasks from localStorage safely.
 * On the very first visit (when the seeded flag is not set), saves and returns 4 sample tasks.
 * If saved data is empty or corrupted, falls back cleanly without crashing the app.
 */
export function loadTasks() {
  const todayKey = getTodayKey();

  try {
    const alreadySeeded = window.localStorage.getItem(SEEDED_KEY) === 'true';
    const raw = window.localStorage.getItem(TASKS_KEY);

    if (!alreadySeeded) {
      const samples = createSampleTasks(todayKey);
      saveTasks(samples);
      window.localStorage.setItem(SEEDED_KEY, 'true');
      return samples;
    }

    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.map(cleanTask).filter(Boolean);
  } catch (error) {
    console.warn('Could not read saved DayArc tasks:', error);
    return [];
  }
}

/**
 * Saves the tasks array into localStorage inside try/catch.
 * Returns true if saving succeeded, false otherwise.
 */
export function saveTasks(tasks) {
  try {
    window.localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    console.warn('Could not save DayArc tasks:', error);
    return false;
  }
}
