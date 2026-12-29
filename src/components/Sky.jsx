import { useMemo } from 'react';
import { getCloudOpacity, getSkyColors, getStarOpacity } from '../utils/colors.js';

// Fixed star positions so stars never jump around when the component re-renders.
const STAR_LIST = [
  { id: 1, x: 6, y: 12, size: 2.2, delay: '0s', duration: '3.2s' },
  { id: 2, x: 12, y: 28, size: 1.5, delay: '1.1s', duration: '4.1s' },
  { id: 3, x: 18, y: 8, size: 2.6, delay: '0.5s', duration: '3.6s' },
  { id: 4, x: 24, y: 21, size: 1.8, delay: '2.0s', duration: '4.5s' },
  { id: 5, x: 31, y: 11, size: 1.4, delay: '0.8s', duration: '2.9s' },
  { id: 6, x: 37, y: 29, size: 2.0, delay: '1.6s', duration: '3.8s' },
  { id: 7, x: 43, y: 7, size: 2.5, delay: '0.3s', duration: '4.2s' },
  { id: 8, x: 49, y: 19, size: 1.6, delay: '2.3s', duration: '3.4s' },
  { id: 9, x: 55, y: 10, size: 2.1, delay: '1.2s', duration: '3.9s' },
  { id: 10, x: 61, y: 24, size: 1.5, delay: '0.2s', duration: '4.6s' },
  { id: 11, x: 67, y: 14, size: 2.7, delay: '1.8s', duration: '3.1s' },
  { id: 12, x: 74, y: 8, size: 1.7, delay: '0.9s', duration: '3.7s' },
  { id: 13, x: 79, y: 26, size: 2.2, delay: '2.1s', duration: '4.3s' },
  { id: 14, x: 85, y: 13, size: 1.6, delay: '0.6s', duration: '3.0s' },
  { id: 15, x: 91, y: 22, size: 2.4, delay: '1.5s', duration: '4.0s' },
  { id: 16, x: 95, y: 9, size: 1.5, delay: '2.4s', duration: '3.5s' },
  { id: 17, x: 9, y: 42, size: 1.6, delay: '1.0s', duration: '4.2s' },
  { id: 18, x: 22, y: 38, size: 2.0, delay: '0.4s', duration: '3.3s' },
  { id: 19, x: 35, y: 45, size: 1.4, delay: '1.9s', duration: '4.4s' },
  { id: 20, x: 52, y: 36, size: 1.8, delay: '0.7s', duration: '3.6s' },
  { id: 21, x: 66, y: 41, size: 1.5, delay: '1.4s', duration: '4.1s' },
  { id: 22, x: 78, y: 39, size: 2.1, delay: '2.2s', duration: '3.4s' },
  { id: 23, x: 89, y: 44, size: 1.7, delay: '0.1s', duration: '3.8s' },
  { id: 24, x: 15, y: 54, size: 1.4, delay: '1.7s', duration: '4.5s' },
  { id: 25, x: 47, y: 50, size: 1.5, delay: '0.8s', duration: '3.2s' },
  { id: 26, x: 72, y: 52, size: 1.6, delay: '2.0s', duration: '4.0s' },
  { id: 27, x: 93, y: 55, size: 1.3, delay: '1.3s', duration: '3.7s' },
];

// Soft cloud shapes drifting horizontally across the daytime sky.
const CLOUD_LIST = [
  { id: 'c1', top: '12%', width: 170, duration: '58s', delay: '-6s', opacity: 0.72 },
  { id: 'c2', top: '24%', width: 220, duration: '74s', delay: '-32s', opacity: 0.56 },
  { id: 'c3', top: '36%', width: 145, duration: '66s', delay: '-18s', opacity: 0.62 },
  { id: 'c4', top: '18%', width: 130, duration: '82s', delay: '-48s', opacity: 0.5 },
];

/**
 * Full-screen living sky background.
 * Smoothly blends colours based on the time in minutes (0 to 1439),
 * showing twinkling stars at night and soft drifting clouds during the day.
 */
export default function Sky({ displayMinutes }) {
  const sky = useMemo(() => getSkyColors(displayMinutes), [displayMinutes]);
  const starOpacity = useMemo(() => getStarOpacity(displayMinutes), [displayMinutes]);
  const cloudOpacity = useMemo(() => getCloudOpacity(displayMinutes), [displayMinutes]);

  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
      aria-hidden="true"
      style={{
        background: `linear-gradient(180deg, ${sky.top} 0%, ${sky.bottom} 100%)`,
      }}
    >
      {/* Subtle warm atmospheric glow near the bottom horizon */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2"
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 50% 85%, rgba(255, 255, 255, 0.14), transparent 70%)',
        }}
      />

      {/* Twinkling stars layer (visible at night, fades away by morning) */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{ opacity: starOpacity }}
      >
        {STAR_LIST.map((star) => (
          <span
            key={star.id}
            className="star-twinkle absolute rounded-full bg-white"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              boxShadow: '0 0 6px rgba(255, 255, 255, 0.85)',
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          />
        ))}
      </div>

      {/* Soft drifting clouds layer (visible during day, fades out at dusk) */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{ opacity: cloudOpacity }}
      >
        {CLOUD_LIST.map((cloud) => (
          <div
            key={cloud.id}
            className="cloud-drift absolute left-0"
            style={{
              top: cloud.top,
              width: `${cloud.width}px`,
              animationDuration: cloud.duration,
              animationDelay: cloud.delay,
              opacity: cloud.opacity,
            }}
          >
            <svg viewBox="0 0 200 72" fill="none" className="w-full h-auto">
              <path
                d="M42 58H160C176.5 58 188 47.5 188 34C188 21.8 178.4 12.2 166.2 11.2C160.8 4.4 151.9 0 141.8 0C130.7 0 121.1 5.3 115.6 13.4C111.7 11.2 107.1 10 102.2 10C89.2 10 78.3 18.7 75 30.6C72.5 29.5 69.7 28.9 66.8 28.9C54.9 28.9 45.2 37.8 44 49.4C31.5 50.2 22 52.8 22 55.2C22 57.1 30.9 58 42 58Z"
                fill="rgba(255, 255, 255, 0.58)"
              />
            </svg>
          </div>
        ))}
      </div>

      {/* Gentle bottom scrim so lower cards stay readable on bright noon skies */}
      <div
        className="absolute inset-x-0 bottom-0 h-64"
        style={{
          background:
            'linear-gradient(180deg, rgba(11, 16, 38, 0) 0%, rgba(11, 16, 38, 0.3) 100%)',
        }}
      />
    </div>
  );
}
