// Utility functions for dates, times, and day/night arc math.

export const DAY_START = 6 * 60; // 06:00 -> 360 minutes
export const DAY_END = 18 * 60; // 18:00 -> 1080 minutes
export const MINUTES_IN_DAY = 24 * 60; // 1440 minutes
export const HALF_DAY = 12 * 60; // 720 minutes

/**
 * Returns today's date as "YYYY-MM-DD" in the user's LOCAL timezone.
 * Using local getters avoids bugs where UTC shifts the date near midnight.
 */
export function getTodayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formats a Date object as a friendly readable date, e.g. "Tue, Dec 29".
 */
export function formatDisplayDate(date = new Date()) {
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Formats a Date object as a live clock string in 24-hour format, e.g. "20:46:03".
 */
export function formatLiveClock(date = new Date()) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

/**
 * Converts a Date object into total minutes since midnight (0 to 1439).
 */
export function dateToMinutes(date = new Date()) {
  return date.getHours() * 60 + date.getMinutes();
}

/**
 * Converts total minutes (0 to 1439) into "HH:MM" text.
 */
export function minutesToTimeString(totalMinutes) {
  const clamped = Math.max(0, Math.min(1439, Math.round(totalMinutes)));
  const hours = Math.floor(clamped / 60);
  const minutes = clamped % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/**
 * Converts "HH:MM" into total minutes since midnight.
 * Returns null if the string is not a valid 24-hour time.
 */
export function timeStringToMinutes(timeString) {
  if (typeof timeString !== 'string') {
    return null;
  }

  const parts = timeString.split(':');
  if (parts.length !== 2) {
    return null;
  }

  const hours = Number(parts[0]);
  const minutes = Number(parts[1]);

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }

  return hours * 60 + minutes;
}

/**
 * Checks whether a time in minutes is during the day (06:00 to 17:59).
 */
export function isDayTime(minutes) {
  return minutes >= DAY_START && minutes < DAY_END;
}

/**
 * Checks whether a task belongs to the same half-day period (day or night)
 * as the currently displayed sky time.
 */
export function isTaskVisibleForTime(taskTimeString, currentMinutes) {
  const taskMinutes = timeStringToMinutes(taskTimeString);
  if (taskMinutes === null) {
    return false;
  }

  return isDayTime(taskMinutes) === isDayTime(currentMinutes);
}

/**
 * Calculates how far along the arc (0 to 1) a given minute is.
 * - Day (06:00 -> 18:00): 0 at 06:00, 0.5 at 12:00, 1 at 18:00.
 * - Night (18:00 -> 06:00): 0 at 18:00, 0.5 at 00:00, 1 at 06:00.
 * Handles midnight wrap-around cleanly.
 */
export function getArcProgress(minutes) {
  const normalized = ((minutes % MINUTES_IN_DAY) + MINUTES_IN_DAY) % MINUTES_IN_DAY;

  if (isDayTime(normalized)) {
    return (normalized - DAY_START) / HALF_DAY;
  }

  // Night runs from 18:00 (1080) through midnight (1440 / 0) to 06:00 (360).
  const nightElapsed =
    normalized >= DAY_END ? normalized - DAY_END : normalized + DAY_START;

  return nightElapsed / HALF_DAY;
}

/**
 * Converts arc progress (0 to 1) into an (x, y) position on an SVG semicircle.
 * Progress 0 is the far left, 0.5 is the top peak, and 1 is the far right.
 */
export function getPointOnArc(progress, centerX, centerY, radius) {
  const clamped = Math.max(0, Math.min(1, progress));
  const angle = Math.PI * (1 - clamped);

  return {
    x: centerX + radius * Math.cos(angle),
    y: centerY - radius * Math.sin(angle),
  };
}

/**
 * Returns a human-friendly label describing the time of day.
 */
export function getTimePhaseLabel(minutes) {
  if (minutes >= 300 && minutes < 450) {
    return 'Sunrise';
  }
  if (minutes >= 450 && minutes < 660) {
    return 'Morning';
  }
  if (minutes >= 660 && minutes < 930) {
    return 'Noon';
  }
  if (minutes >= 930 && minutes < 1050) {
    return 'Golden Hour';
  }
  if (minutes >= 1050 && minutes < 1170) {
    return 'Sunset';
  }
  return 'Night';
}

/**
 * Finds the earliest unfinished task today that is strictly after the real current time.
 */
export function getNextTask(tasks, nowDate = new Date()) {
  const nowSeconds =
    nowDate.getHours() * 3600 +
    nowDate.getMinutes() * 60 +
    nowDate.getSeconds();

  let bestTask = null;
  let bestSeconds = Infinity;

  for (const task of tasks) {
    if (task.done) {
      continue;
    }

    const taskMinutes = timeStringToMinutes(task.time);
    if (taskMinutes === null) {
      continue;
    }

    const taskSeconds = taskMinutes * 60;
    if (taskSeconds > nowSeconds && taskSeconds < bestSeconds) {
      bestTask = task;
      bestSeconds = taskSeconds;
    }
  }

  return bestTask;
}

/**
 * Formats the remaining time until a target "HH:MM" today as e.g. "1h 14m 05s".
 */
export function formatCountdown(targetTimeString, nowDate = new Date()) {
  const targetMinutes = timeStringToMinutes(targetTimeString);
  if (targetMinutes === null) {
    return '';
  }

  const nowSeconds =
    nowDate.getHours() * 3600 +
    nowDate.getMinutes() * 60 +
    nowDate.getSeconds();

  const remaining = Math.max(0, targetMinutes * 60 - nowSeconds);
  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;

  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
  }
  return `${seconds}s`;
}

/**
 * Sorts tasks chronologically by their "HH:MM" time, then alphabetically by title.
 */
export function sortTasksByTime(tasks) {
  return [...tasks].sort((a, b) => {
    const timeA = timeStringToMinutes(a.time) ?? 0;
    const timeB = timeStringToMinutes(b.time) ?? 0;

    if (timeA !== timeB) {
      return timeA - timeB;
    }
    return a.title.localeCompare(b.title);
  });
}
