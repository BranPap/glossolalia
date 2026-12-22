import { useId } from "react";
import type { GroundProps } from "./Habitat";

const water = {
  day: [["#6FB6D2", 0.92], "#3B6E9E"],
  dusk: [["#C9887A", 0.9], "#5A4A86"],
  night: [["#34327A", 0.95], "#1B1446"],
} as const;
const waves = Array.from({ length: 9 }, (_, i) => `q20 ${i % 2 === 0 ? -6 : 6} 40 0`).join("");
const seaweed = [
  { x: 64, height: 70, sway: 8 },
  { x: 76, height: 50, sway: -8 },
  { x: 298, height: 64, sway: 8 },
];
const bubbles = [
  [110, 120, 2],
  [118, 100, 3],
  [256, 140, 4],
  [262, 116, 2],
  [252, 96, 3],
] as const;

/** Oli's home, a glowing tide pool. */
export function TidePool({ time, tone }: GroundProps) {
  const depth = useId();
  const [[surface, surfaceOpacity], deep] = water[time];
  return (
    <>
      <linearGradient id={depth} gradientUnits="userSpaceOnUse" x1="0" y1="71" x2="0" y2="232">
        <stop stopColor={surface} stopOpacity={surfaceOpacity} />
        <stop offset="1" stopColor={deep} />
      </linearGradient>
      <path d={`M0 74${waves}V900H0Z`} fill={`url(#${depth})`} />
      <path
        d={[70, 170, 270].map((x) => `M${x} 76h22L${x - 10} 200h-24Z`).join("")}
        fill="white"
        opacity={time === "night" ? 0.04 : 0.1}
      />
      <path d="M0 206Q180 186 360 200V900H0Z" fill={tone("#E2C49A")} />
      <ellipse cx="36" cy="206" rx="38" ry="20" fill={tone("#7C6E86")} />
      <ellipse cx="330" cy="204" rx="34" ry="22" fill={tone("#7C6E86")} />
      <ellipse cx="318" cy="196" rx="18" ry="10" fill={tone("#9A8CA6")} />
      <path
        d={seaweed
          .map(
            ({ x, height: h, sway }) =>
              `M${x} 214q${sway} ${-h / 4} ${sway / 2} ${-h / 2}Q${x - sway} ${214 - h * 0.75} ${x - sway * 0.3} ${214 - h}`,
          )
          .join("")}
        fill="none"
        stroke={tone("#5E9E84")}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <g fill="none" stroke="white" strokeWidth="1.2" opacity="0.55">
        {bubbles.map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
      </g>
    </>
  );
}
