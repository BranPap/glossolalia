import { useId } from "react";
import { mix, plum } from "./colour";
import { Sparkle } from "./Sparkle";

export type TimeOfDay = "day" | "dusk" | "night";

export function timeOfDay(at: number): TimeOfDay {
  const hour = new Date(at).getHours();
  if (hour >= 6 && hour < 18) return "day";
  return hour >= 18 && hour < 21 ? "dusk" : "night";
}

/** The drawing's size and the line Hop stands on, from SceneView.swift. */
export const scene = { width: 360, height: 232, groundY: 170 };

const skies = {
  day: ["#9CCFEA", "#F6E3CC"],
  dusk: ["#E98F6A", "#F5CFA4"],
  night: ["#1E0F3F", "#4B2B7A"],
} as const;
const dimming = { day: 0, dusk: 0.18, night: 0.5 };
const stars = [
  [34, 28, 9],
  [82, 58, 6],
  [130, 22, 8],
  [176, 50, 5],
  [222, 26, 7],
  [252, 72, 5],
  [338, 92, 6],
  [20, 88, 5],
] as const;

interface KopjeProps {
  time: TimeOfDay;
  /** The right edge of what's in view, so the sun or moon can move in from it. */
  visibleRight: number;
}

/** Hop's home, a rock outcrop. The ground carries on below the scene to fill tall frames. */
export function Kopje({ time, visibleRight }: KopjeProps) {
  const sky = useId();
  const tone = (hex: string) => mix(hex, plum, dimming[time]);
  const [top, bottom] = skies[time];
  return (
    <>
      <linearGradient id={sky} x2="0" y2="1">
        <stop stopColor={top} />
        <stop offset="1" stopColor={bottom} />
      </linearGradient>
      <rect width="360" height="232" fill={`url(#${sky})`} />
      <SkyLight time={time} shift={Math.min(0, visibleRight - scene.width)} />

      <path
        d="M0 176Q70 146 150 168Q260 140 360 164V900H0Z"
        fill={tone(time === "dusk" ? "#C9A079" : "#CDBB92")}
      />
      <path
        d="M78 232Q82 186 104 172Q180 164 256 172Q280 186 284 232V900H78Z"
        fill={tone("#A89C8F")}
      />
      <path d="M104 172Q180 164 256 172Q180 186 104 180Z" fill={tone("#BCB1A4")} />
      <g fill="none" strokeLinecap="round">
        <path
          d="M128 190L138 206L132 220M230 192L222 210M196 214L204 228"
          stroke={tone("#857868")}
          strokeWidth="2"
        />
        <path
          d={[30, 52, 318, 340]
            .map(
              (x) =>
                `M${x - 6} 232q0-10.8-5-18M${x} 232q0-14.4 1-24M${x + 6} 232q0-9.6 6-16`,
            )
            .join("")}
          stroke={tone("#7E9F5E")}
          strokeWidth="3"
        />
      </g>
    </>
  );
}

function SkyLight({ time, shift }: { time: TimeOfDay; shift: number }) {
  const moved = `translate(${shift} 0)`;
  switch (time) {
    case "day":
      return (
        <g transform={moved}>
          <circle cx="300" cy="48" r="36" fill="#FFF4C8" opacity="0.45" />
          <circle cx="300" cy="48" r="20" fill="#FFE08A" />
        </g>
      );
    case "dusk":
      return (
        <g transform={moved}>
          <circle cx="292" cy="96" r="48" fill="#FFC07A" opacity="0.4" />
          <circle cx="292" cy="96" r="28" fill="#FFB45E" />
        </g>
      );
    case "night":
      return (
        <>
          {stars.map(([x, y, size]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${size / 2} ${(size * 1.25) / 2})`}>
              <Sparkle />
            </g>
          ))}
          <g transform={moved}>
            <path
              d="M298.75 29.05A17 17 0 1 0 315.17 53.67A15 15 0 0 1 298.75 29.05Z"
              fill="#FFF1D0"
            />
          </g>
        </>
      );
  }
}
