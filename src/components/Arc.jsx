import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CATEGORIES } from '../utils/colors.js';
import {
  getArcProgress,
  getPointOnArc,
  isDayTime,
  isTaskVisibleForTime,
  timeStringToMinutes,
} from '../utils/time.js';

// SVG coordinate constants for the semicircle arc.
const VIEWBOX_WIDTH = 720;
const VIEWBOX_HEIGHT = 340;
const CENTER_X = 360;
const CENTER_Y = 276;
const RADIUS = 232;

// Tasks within this many minutes are fanned radially so dots never hide each other.
const CLUSTER_GAP_MINUTES = 14;
const RADIAL_STEP_PX = 23;

/**
 * Generates an SVG 5-point star path centred at (0, 0).
 */
function buildStarPath(outerRadius = 11, innerRadius = 4.8) {
  const points = [];
  for (let i = 0; i < 10; i += 1) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const x = r * Math.cos(angle);
    const y = r * Math.sin(angle);
    points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return `M${points.join(' L')} Z`;
}

const STAR_PATH = buildStarPath(12.5, 5.4);

/**
 * Computes screen positions for visible task dots on the arc.
 * Sorts by arc position (so 23:55 and 00:05 are neighbors on the night arc).
 * If two or more tasks share the same time (or are very close), they fan out
 * along the line perpendicular to the arc so every single dot stays clickable.
 */
function layoutTaskDots(visibleTasks) {
  const withProgress = visibleTasks
    .map((task) => {
      const minutes = timeStringToMinutes(task.time);
      if (minutes === null) {
        return null;
      }
      return {
        task,
        minutes,
        progress: getArcProgress(minutes),
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.progress - b.progress || a.task.title.localeCompare(b.task.title));

  const clusters = [];
  const gapProgress = CLUSTER_GAP_MINUTES / (12 * 60);

  for (const item of withProgress) {
    const lastCluster = clusters[clusters.length - 1];
    if (lastCluster && Math.abs(item.progress - lastCluster.anchorProgress) <= gapProgress) {
      lastCluster.tasks.push(item);
    } else {
      clusters.push({
        anchorProgress: item.progress,
        tasks: [item],
      });
    }
  }

  const placed = [];

  for (const cluster of clusters) {
    const count = cluster.tasks.length;
    const step = count > 3 ? 19 : RADIAL_STEP_PX;

    cluster.tasks.forEach(({ task, progress }, index) => {
      const basePoint = getPointOnArc(progress, CENTER_X, CENTER_Y, RADIUS);
      const angle = Math.PI * (1 - progress);

      // Center the fan evenly across the arc curve:
      // e.g. 2 dots -> -11.5px and +11.5px; 3 dots -> -23px, 0px, +23px
      const offset = (index - (count - 1) / 2) * step;

      // Unit vector pointing outward from the semicircle centre.
      const normalX = Math.cos(angle);
      const normalY = -Math.sin(angle);

      placed.push({
        task,
        baseX: basePoint.x,
        baseY: basePoint.y,
        x: basePoint.x + normalX * offset,
        y: basePoint.y + normalY * offset,
        isOffset: Math.abs(offset) > 1,
      });
    });
  }

  return placed;
}

/**
 * Displays the SVG semicircle arc, sun (day) or moon (night),
 * glowing task dots / completed stars, and the selected task details card.
 */
export default function Arc({
  tasks,
  displayMinutes,
  selectedTaskId,
  onSelectTask,
  onToggleDone,
  onEditTask,
  onDeleteTask,
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const isDay = isDayTime(displayMinutes);
  const currentProgress = getArcProgress(displayMinutes);
  const celestialPos = getPointOnArc(currentProgress, CENTER_X, CENTER_Y, RADIUS);

  // Build SVG arc paths for the full track and the travelled portion.
  const fullArcPath = `M ${CENTER_X - RADIUS} ${CENTER_Y} A ${RADIUS} ${RADIUS} 0 0 1 ${CENTER_X + RADIUS} ${CENTER_Y}`;
  const elapsedArcPath = `M ${CENTER_X - RADIUS} ${CENTER_Y} A ${RADIUS} ${RADIUS} 0 0 1 ${celestialPos.x.toFixed(2)} ${celestialPos.y.toFixed(2)}`;

  // Filter tasks so daytime shows day tasks and nighttime shows night tasks.
  const visibleTasks = useMemo(
    () => tasks.filter((task) => isTaskVisibleForTime(task.time, displayMinutes)),
    [tasks, displayMinutes]
  );

  const placedDots = useMemo(() => layoutTaskDots(visibleTasks), [visibleTasks]);
  const selectedTask = useMemo(
    () => tasks.find((task) => task.id === selectedTaskId) ?? null,
    [tasks, selectedTaskId]
  );
  const isConfirmingDelete = Boolean(selectedTask && confirmDeleteId === selectedTask.id);

  const startLabel = isDay ? '06:00' : '18:00';
  const peakLabel = isDay ? '12:00' : '00:00';
  const endLabel = isDay ? '18:00' : '06:00';

  return (
    <section aria-label="Day and night arc" className="w-full max-w-3xl mx-auto">
      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
          className="w-full h-auto overflow-visible select-none"
          role="group"
          aria-label={
            isDay
              ? `Daytime sun arc showing ${placedDots.length} scheduled task${placedDots.length === 1 ? '' : 's'}`
              : `Nighttime moon arc showing ${placedDots.length} scheduled task${placedDots.length === 1 ? '' : 's'}`
          }
        >
          <defs>
            {/* Soft glow filter for task dots and completed stars */}
            <filter id="dotGlow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="4.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Warm glow for the sun */}
            <radialGradient id="sunHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff7cc" stopOpacity="0.95" />
              <stop offset="38%" stopColor="#ffd166" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#ff9a76" stopOpacity="0" />
            </radialGradient>

            {/* Soft silver glow for the moon */}
            <radialGradient id="moonHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.7" />
              <stop offset="50%" stopColor="#93c5fd" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#93c5fd" stopOpacity="0" />
            </radialGradient>

            {/* Mask that carves a crisp crescent shape for the moon */}
            <mask id="crescentMask">
              <rect x="0" y="0" width={VIEWBOX_WIDTH} height={VIEWBOX_HEIGHT} fill="black" />
              <circle cx={celestialPos.x} cy={celestialPos.y} r="17" fill="white" />
              <circle cx={celestialPos.x + 8} cy={celestialPos.y - 6} r="14" fill="black" />
            </mask>
          </defs>

          {/* Subtle horizon baseline */}
          <line
            x1={CENTER_X - RADIUS - 32}
            y1={CENTER_Y}
            x2={CENTER_X + RADIUS + 32}
            y2={CENTER_Y}
            stroke="rgba(255, 255, 255, 0.3)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Full dashed semicircle track */}
          <path
            d={fullArcPath}
            fill="none"
            stroke="rgba(255, 255, 255, 0.34)"
            strokeWidth="2.5"
            strokeDasharray="6 8"
            strokeLinecap="round"
          />

          {/* Travelled portion of the arc */}
          {currentProgress > 0.005 && (
            <path
              d={elapsedArcPath}
              fill="none"
              stroke={isDay ? 'rgba(255, 245, 200, 0.92)' : 'rgba(191, 219, 254, 0.85)'}
              strokeWidth="3"
              strokeLinecap="round"
            />
          )}

          {/* Small tick marks at start, peak, and end */}
          <text
            x={CENTER_X - RADIUS}
            y={CENTER_Y + 28}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="15"
            fontWeight="600"
            stroke="rgba(11, 16, 38, 0.5)"
            strokeWidth="3.5"
            style={{ paintOrder: 'stroke' }}
          >
            {startLabel}
          </text>
          <text
            x={CENTER_X}
            y={CENTER_Y - RADIUS - 22}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="14"
            fontWeight="600"
            stroke="rgba(11, 16, 38, 0.5)"
            strokeWidth="3.5"
            style={{ paintOrder: 'stroke' }}
          >
            {peakLabel}
          </text>
          <text
            x={CENTER_X + RADIUS}
            y={CENTER_Y + 28}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="15"
            fontWeight="600"
            stroke="rgba(11, 16, 38, 0.5)"
            strokeWidth="3.5"
            style={{ paintOrder: 'stroke' }}
          >
            {endLabel}
          </text>

          {/* Subtle mode label inside the arc */}
          <text
            x={CENTER_X}
            y={CENTER_Y - 18}
            textAnchor="middle"
            fill="rgba(255, 255, 255, 0.92)"
            fontSize="13"
            fontWeight="600"
            letterSpacing="0.06em"
            stroke="rgba(11, 16, 38, 0.45)"
            strokeWidth="3"
            style={{ paintOrder: 'stroke' }}
          >
            {isDay ? 'DAY ARC · SUN' : 'NIGHT ARC · MOON'}
          </text>

          {/* Celestial body drawn behind task dots so dots stay visible & clickable */}
          <g pointerEvents="none">
            {isDay ? (
              <>
                <circle cx={celestialPos.x} cy={celestialPos.y} r="44" fill="url(#sunHalo)" />
                <circle
                  cx={celestialPos.x}
                  cy={celestialPos.y}
                  r="17"
                  fill="#fff7d6"
                  stroke="#fbbf24"
                  strokeWidth="2.5"
                />
              </>
            ) : (
              <>
                <circle cx={celestialPos.x} cy={celestialPos.y} r="42" fill="url(#moonHalo)" />
                <rect
                  x={celestialPos.x - 24}
                  y={celestialPos.y - 24}
                  width="48"
                  height="48"
                  fill="#f1f5f9"
                  mask="url(#crescentMask)"
                />
              </>
            )}
          </g>

          {/* Task dots (unfinished) and stars (completed) */}
          {placedDots.map(({ task, baseX, baseY, x, y, isOffset }) => {
            const category = CATEGORIES[task.category] ?? CATEGORIES.Personal;
            const isSelected = task.id === selectedTaskId;

            return (
              <g key={task.id}>
                {/* Faint guide line when a dot is fanned out to prevent overlap */}
                {isOffset && (
                  <line
                    x1={baseX}
                    y1={baseY}
                    x2={x}
                    y2={y}
                    stroke="rgba(255, 255, 255, 0.5)"
                    strokeWidth="1.2"
                  />
                )}

                <g
                  transform={`translate(${x}, ${y})`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${task.title} at ${task.time}, ${task.category}${task.done ? ', completed' : ''}. Press Enter for details.`}
                  aria-pressed={isSelected}
                  onClick={() => {
                    setConfirmDeleteId(null);
                    onSelectTask(isSelected ? null : task.id);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setConfirmDeleteId(null);
                      onSelectTask(isSelected ? null : task.id);
                    }
                  }}
                  style={{ cursor: 'pointer', outline: 'none' }}
                  className="arc-dot-button"
                >
                  {/* Large invisible tap target for easy touch use on phones */}
                  <circle r="20" fill="transparent" />

                  {/* Accessible keyboard focus ring */}
                  <circle
                    className="dot-focus-ring"
                    r="18"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2.5"
                    opacity="0"
                  />

                  {/* Selection ring */}
                  {isSelected && (
                    <circle
                      r="16"
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />
                  )}

                  {task.done ? (
                    // Completed tasks turn into a glowing animated star with a sparkle ring!
                    <g key="completed-star">
                      <motion.circle
                        r="8"
                        fill="none"
                        stroke="#fde047"
                        strokeWidth="2"
                        initial={{ r: 8, opacity: 0.9 }}
                        animate={{ r: 22, opacity: 0 }}
                        transition={{ duration: 0.55, ease: 'easeOut' }}
                      />
                      <motion.path
                        d={STAR_PATH}
                        fill="#fde047"
                        stroke="#ffffff"
                        strokeWidth="1.3"
                        filter="url(#dotGlow)"
                        initial={{ scale: 0.25, rotate: -45, opacity: 0 }}
                        animate={{ scale: isSelected ? 1.2 : 1, rotate: 0, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 16 }}
                      />
                    </g>
                  ) : (
                    // Unfinished tasks appear as a glowing dot in their category colour.
                    <motion.g
                      key="active-dot"
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: isSelected ? 1.28 : 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    >
                      <circle
                        r="11.5"
                        fill={category.color}
                        opacity="0.35"
                        filter="url(#dotGlow)"
                      />
                      <circle
                        r="7.8"
                        fill={category.color}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                    </motion.g>
                  )}
                </g>
              </g>
            );
          })}
        </svg>

        {/* Small note when no tasks fall in the current half of the day */}
        {placedDots.length === 0 && (
          <p className="text-center text-xs sm:text-sm text-white/90 drop-shadow mt-1">
            No tasks scheduled for the {isDay ? 'daytime (06:00–17:59)' : 'nighttime (18:00–05:59)'}.
            {tasks.length > 0 && ' Slide the time bar to see the other arc.'}
          </p>
        )}
      </div>

      {/* Selected dot details panel rendered cleanly below the arc so nothing overlaps */}
      <AnimatePresence>
        {selectedTask && (
          <motion.div
            key={selectedTask.id}
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="glass-panel mt-3 rounded-2xl p-4"
            role="region"
            aria-label="Selected task details"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                    style={{
                      backgroundColor: CATEGORIES[selectedTask.category]?.bgTint,
                      border: `1px solid ${CATEGORIES[selectedTask.category]?.borderTint}`,
                      color: '#f8fafc',
                    }}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: CATEGORIES[selectedTask.category]?.color }}
                    />
                    {selectedTask.category}
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-white/80">
                    {selectedTask.time}
                  </span>
                  {selectedTask.done && (
                    <span className="rounded-full bg-amber-300/20 border border-amber-300/50 px-2 py-0.5 text-xs font-medium text-amber-200">
                      ★ Completed
                    </span>
                  )}
                </div>
                <h3
                  className={`text-base font-semibold break-words ${
                    selectedTask.done ? 'line-through text-white/70' : 'text-white'
                  }`}
                >
                  {selectedTask.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => {
                  setConfirmDeleteId(null);
                  onSelectTask(null);
                }}
                aria-label="Close task details"
                className="shrink-0 rounded-lg px-2 py-1 text-sm text-white/80 hover:text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {isConfirmingDelete ? (
                <>
                  <span className="text-xs text-rose-200 mr-1">
                    Delete this task?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteTask(selectedTask.id);
                      setConfirmDeleteId(null);
                      onSelectTask(null);
                    }}
                    className="rounded-xl bg-rose-500 hover:bg-rose-400 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onToggleDone(selectedTask.id)}
                    className="rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                  >
                    {selectedTask.done ? 'Undo done' : 'Mark done'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDeleteId(null);
                      onEditTask(selectedTask);
                    }}
                    className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(selectedTask.id)}
                    className="rounded-xl bg-rose-500/25 hover:bg-rose-500/40 border border-rose-300/40 px-3 py-1.5 text-xs font-semibold text-rose-100 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
