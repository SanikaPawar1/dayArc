# DayArc

**DayArc** is a visual daily planner that turns your day into a living sky. Watch the sun cross a semicircle arc from sunrise to sunset, watch the moon travel the same arc through the night, and see each task glow at its scheduled time.

**Live Demo:** [https://day-arc.vercel.app](https://day-arc.vercel.app)

Built as a Frontend Developer internship assignment using React, Vite, Tailwind CSS, SVG, and Motion.

---

## Features

- **Living Sky**: Smooth RGB colour blending across the full 24-hour cycle:
  - Night: `#0b1026` to `#1b2650`
  - Sunrise: `#ff9a76` to `#ffd3a5`
  - Noon: `#4facfe` to `#bde9ff`
  - Sunset: `#ff6a5b` to `#6a4c93`
- **Sun & Moon Semicircle Arc**:
  - From `06:00` to `18:00`, the sun travels left to right across the SVG arc.
  - From `18:00` to `06:00`, the crescent moon travels the same arc (wrapping cleanly through midnight).
- **Atmosphere**: Soft drifting clouds during the day and twinkling stars at night.
- **24-Hour Time Slider**: Preview any time from `00:00` to `23:59`, and click **Now** to jump back to the real time.
- **Task Dots & Stars**:
  - Day tasks appear on the daytime arc; night tasks appear on the nighttime arc.
  - Dots at the same time (or within 14 minutes of each other) fan outward along the arc so none hide each other.
  - Clicking or pressing Enter on a dot opens its details card right below the arc.
  - Completing a task turns its dot into a glowing star with a pop-in animation.
- **Full Task Management**:
  - Add, edit, delete (with inline Confirm and Cancel), mark done, and undo.
  - Fields: Title (required, max 40 characters with counter), Time (required), and Category (`Study`, `Health`, `Work`, `Personal`) with distinct colours.
  - Automatically sorted chronologically by time and scoped to today's local date.
  - Progress indicator (for example, `2 of 5 done`) with an animated progress bar.
  - Four sample tasks load on your very first visit only.
- **Next Task Card**: Always tracks the earliest unfinished task after the *real* current time, with a live countdown ticking every second.
- **Persistence & Safety**: Saved in `localStorage` inside `try/catch`, safely validating and ignoring corrupted or empty entries.
- **Responsive & Accessible**: Mobile-first layout starting from `360px` width, dark translucent glass cards for readable contrast across every sky colour, labelled inputs, keyboard focus rings, `Escape` to close modals and dot details, and full support for `prefers-reduced-motion`.

---

## How to Run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   ```
4. Preview the production build locally:
   ```bash
   npm run preview
   ```

No backend, database, or API keys are required.

---

## Folder Structure

```text
Frontend_Task/
├── index.html              # HTML entry point
├── package.json            # Dependencies and scripts
├── vite.config.js          # Vite + React + Tailwind v4 configuration
├── README.md               # Project documentation
└── src/
    ├── main.jsx            # App bootstrap wrapped in MotionConfig (reducedMotion="user")
    ├── index.css           # Tailwind import, glass card style, slider, cloud/star animations
    ├── App.jsx             # Main layout, live clock, preview time, task CRUD, Escape handler
    ├── components/
    │   ├── Sky.jsx         # Full-screen blended sky gradient, drifting clouds, twinkling stars
    │   ├── Arc.jsx         # SVG semicircle arc, sun/moon, task dots/stars, dot details panel
    │   ├── TimeSlider.jsx  # 00:00–23:59 range slider with visual sky track and "Now" button
    │   ├── NextTask.jsx    # Next unfinished task after real time with live countdown
    │   ├── TaskList.jsx    # Progress bar, sorted task list, done/undo, edit, confirm delete
    │   └── TaskForm.jsx    # Accessible modal form to add or edit a task
    └── utils/
        ├── time.js         # Local date keys, time parsing, midnight arc math, countdown, sorting
        ├── colors.js       # Sky colour keyframes, RGB interpolation, category colours
        └── storage.js      # Safe localStorage load/save, data cleaning, first-visit samples
```

---

## Limitations

- **Single-day view**: Tasks belong to a local date (`YYYY-MM-DD`), and other dates are preserved in `localStorage`, but there is no date picker yet to browse past or future days.
- **Browser-local storage**: Tasks live in the current browser's `localStorage` and do not sync across devices or browsers.
- **No recurring tasks or reminders**: Each task is a one-time entry for today; there are no push notifications or repeating schedules.
- **Very dense clusters**: If many tasks (e.g., 6+) share the exact same minute, the radial fan spreads far from the arc line.

---

## What I Would Improve Next

- Add a date switcher (Yesterday / Today / Tomorrow / Calendar) to browse and plan multiple days.
- Add category filter chips above the task list and arc.
- Support optional drag-along-the-arc to reschedule a task's time visually.
- Add a light/dark glass contrast toggle and optional sound or browser notifications for upcoming tasks.
- Add automated component and unit tests (Vitest + React Testing Library) for the time/arc math and CRUD flows.

---

## AI Tools Used

- **Claude** — Used to brainstorm the DayArc concept and structure the assignment prompt.
- **Antigravity (AI Coding Agent)** — Used to write the code, component architecture, styles, and documentation.
