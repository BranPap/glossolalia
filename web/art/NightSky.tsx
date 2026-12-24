import "./NightSky.css";

// Fixed positions (percent of the screen), copied from NightSky in Theme.swift.
const stars = [
  { x: 8, y: 6, size: 14, opacity: 0.9 },
  { x: 86, y: 9, size: 10, opacity: 0.7 },
  { x: 62, y: 4, size: 7, opacity: 0.6 },
  { x: 93, y: 31, size: 12, opacity: 0.8 },
  { x: 5, y: 38, size: 9, opacity: 0.6 },
  { x: 18, y: 62, size: 7, opacity: 0.5 },
  { x: 90, y: 58, size: 8, opacity: 0.55 },
  { x: 12, y: 88, size: 12, opacity: 0.7 },
  { x: 80, y: 84, size: 10, opacity: 0.65 },
  { x: 48, y: 95, size: 7, opacity: 0.5 },
  { x: 35, y: 16, size: 6, opacity: 0.45 },
  { x: 72, y: 72, size: 6, opacity: 0.4 },
];

/** Amethyst night, a brighter glow near the top and a scatter of gold sparkles. */
export function NightSky() {
  return (
    <div className="night-sky" aria-hidden="true">
      {stars.map(({ x, y, size, opacity }) => (
        <svg
          key={`${x}-${y}`}
          viewBox="-1 -1 2 2"
          preserveAspectRatio="none"
          width={size}
          height={size * 1.25}
          style={{ left: `${x}%`, top: `${y}%`, opacity }}
        >
          <path d="M0-1Q.18-.18 1 0Q.18 .18 0 1Q-.18 .18-1 0Q-.18-.18 0-1Z" />
        </svg>
      ))}
    </div>
  );
}
