import { getTimePhaseLabel, minutesToTimeString } from '../utils/time.js';

// Visual gradient representing the 24-hour sky cycle along the slider bar.
const SLIDER_GRADIENT =
  'linear-gradient(90deg, #0b1026 0%, #1b2650 18%, #ff9a76 25%, #ffd3a5 29%, #4facfe 42%, #bde9ff 54%, #4facfe 64%, #ff6a5b 75%, #6a4c93 80%, #1b2650 86%, #0b1026 100%)';

/**
 * Interactive 24-hour time slider (00:00 to 23:59) with a "Now" button.
 * Lets the user preview any moment of the sky while keeping track of real time.
 */
export default function TimeSlider({
  displayMinutes,
  isPreviewing,
  onChangeMinutes,
  onResetNow,
}) {
  const formattedTime = minutesToTimeString(displayMinutes);
  const phaseLabel = getTimePhaseLabel(displayMinutes);

  return (
    <section
      aria-label="Sky time preview slider"
      className="glass-panel rounded-2xl p-4 sm:p-5 w-full"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="dayarc-time-slider"
            className="text-sm font-medium text-white/85"
          >
            Sky Time
          </label>
          <span className="text-lg font-bold tabular-nums tracking-tight text-white">
            {formattedTime}
          </span>
          <span className="rounded-full bg-white/15 border border-white/25 px-2.5 py-0.5 text-xs font-medium text-white">
            {phaseLabel}
          </span>
          {isPreviewing ? (
            <span className="rounded-full bg-amber-300/20 border border-amber-300/50 px-2.5 py-0.5 text-xs font-semibold text-amber-200">
              Preview
            </span>
          ) : (
            <span className="rounded-full bg-emerald-400/20 border border-emerald-300/50 px-2.5 py-0.5 text-xs font-semibold text-emerald-200">
              Live
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onResetNow}
          disabled={!isPreviewing}
          className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition border focus-visible:outline-2 focus-visible:outline-white ${
            isPreviewing
              ? 'bg-white text-slate-900 border-white hover:bg-amber-100 cursor-pointer shadow'
              : 'bg-white/10 text-white/55 border-white/20 cursor-default'
          }`}
        >
          Now
        </button>
      </div>

      <input
        id="dayarc-time-slider"
        type="range"
        min={0}
        max={1439}
        step={1}
        value={displayMinutes}
        onChange={(event) => onChangeMinutes(Number(event.target.value))}
        aria-valuetext={`${formattedTime}, ${phaseLabel}`}
        className="dayarc-slider"
        style={{ background: SLIDER_GRADIENT }}
      />

      {/* Time markers aligned beneath the slider */}
      <div className="mt-2 flex items-center justify-between text-[11px] sm:text-xs font-medium tabular-nums text-white/75">
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>23:59</span>
      </div>
    </section>
  );
}
