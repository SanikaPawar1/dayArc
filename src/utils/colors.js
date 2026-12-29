// Utility functions for sky colour blending and task category colours.

/**
 * Keyframes for the living sky gradient across a 24-hour day (0 to 1440 minutes).
 * Colours match the DayArc palette:
 * - Night:   #0b1026 -> #1b2650
 * - Sunrise: #ff9a76 -> #ffd3a5
 * - Noon:    #4facfe -> #bde9ff
 * - Sunset:  #ff6a5b -> #6a4c93
 */
const SKY_STOPS = [
  { minute: 0, top: '#0b1026', bottom: '#1b2650' }, // 00:00 Night
  { minute: 270, top: '#0b1026', bottom: '#1b2650' }, // 04:30 Deep night
  { minute: 360, top: '#ff9a76', bottom: '#ffd3a5' }, // 06:00 Sunrise
  { minute: 410, top: '#ff9a76', bottom: '#ffd3a5' }, // 06:50 Hold warm sunrise
  { minute: 600, top: '#4facfe', bottom: '#bde9ff' }, // 10:00 Clear sky
  { minute: 720, top: '#4facfe', bottom: '#bde9ff' }, // 12:00 Noon
  { minute: 880, top: '#4facfe', bottom: '#bde9ff' }, // 14:40 Afternoon blue
  { minute: 1080, top: '#ff6a5b', bottom: '#6a4c93' }, // 18:00 Sunset
  { minute: 1125, top: '#ff6a5b', bottom: '#6a4c93' }, // 18:45 Dusk glow
  { minute: 1200, top: '#0b1026', bottom: '#1b2650' }, // 20:00 Night
  { minute: 1440, top: '#0b1026', bottom: '#1b2650' }, // 24:00 Night (loops smoothly)
];

/**
 * Category metadata: each category has its own clear, accessible accent colour.
 */
export const CATEGORIES = {
  Study: {
    label: 'Study',
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.7)',
    bgTint: 'rgba(56, 189, 248, 0.2)',
    borderTint: 'rgba(56, 189, 248, 0.55)',
  },
  Health: {
    label: 'Health',
    color: '#34d399',
    glow: 'rgba(52, 211, 153, 0.7)',
    bgTint: 'rgba(52, 211, 153, 0.2)',
    borderTint: 'rgba(52, 211, 153, 0.55)',
  },
  Work: {
    label: 'Work',
    color: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.75)',
    bgTint: 'rgba(251, 191, 36, 0.2)',
    borderTint: 'rgba(251, 191, 36, 0.55)',
  },
  Personal: {
    label: 'Personal',
    color: '#f472b6',
    glow: 'rgba(244, 114, 182, 0.7)',
    bgTint: 'rgba(244, 114, 182, 0.2)',
    borderTint: 'rgba(244, 114, 182, 0.55)',
  },
};

export const CATEGORY_NAMES = Object.keys(CATEGORIES);

/**
 * Converts a 6-digit hex colour like "#ff9a76" into { r, g, b }.
 */
function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const value = parseInt(clean, 16);

  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

/**
 * Blends two hex colours smoothly using a factor between 0 (first) and 1 (second).
 */
function mixColors(hexA, hexB, factor) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);

  const r = Math.round(a.r + (b.r - a.r) * factor);
  const g = Math.round(a.g + (b.g - a.g) * factor);
  const bl = Math.round(a.b + (b.b - a.b) * factor);

  return `rgb(${r}, ${g}, ${bl})`;
}

/**
 * Returns the blended top and bottom sky gradient colours for any minute (0 to 1439).
 */
export function getSkyColors(minutes) {
  const clamped = Math.max(0, Math.min(1440, minutes));

  // Find the two stops that surround the current minute.
  let start = SKY_STOPS[0];
  let end = SKY_STOPS[SKY_STOPS.length - 1];

  for (let i = 0; i < SKY_STOPS.length - 1; i += 1) {
    if (clamped >= SKY_STOPS[i].minute && clamped <= SKY_STOPS[i + 1].minute) {
      start = SKY_STOPS[i];
      end = SKY_STOPS[i + 1];
      break;
    }
  }

  const span = end.minute - start.minute;
  const factor = span === 0 ? 0 : (clamped - start.minute) / span;

  return {
    top: mixColors(start.top, end.top, factor),
    bottom: mixColors(start.bottom, end.bottom, factor),
  };
}

/**
 * Returns opacity (0 to 1) for drifting clouds so they fade gently in and out.
 */
export function getCloudOpacity(minutes) {
  if (minutes >= 420 && minutes <= 1020) {
    return 0.85;
  }
  if (minutes > 320 && minutes < 420) {
    return ((minutes - 320) / 100) * 0.85;
  }
  if (minutes > 1020 && minutes < 1140) {
    return ((1140 - minutes) / 120) * 0.85;
  }
  return 0;
}

/**
 * Returns opacity (0 to 1) for twinkling stars so they shine cleanly at night.
 */
export function getStarOpacity(minutes) {
  if (minutes <= 290 || minutes >= 1170) {
    return 1;
  }
  if (minutes > 290 && minutes < 390) {
    return 1 - (minutes - 290) / 100;
  }
  if (minutes > 1070 && minutes < 1170) {
    return (minutes - 1070) / 100;
  }
  return 0;
}
