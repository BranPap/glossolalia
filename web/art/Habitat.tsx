import { type ComponentType, useId } from "react";
import type { Species } from "../engine/mood";
import { BismuthForest } from "./BismuthForest";
import { mix, shade } from "./colour";
import { Kopje } from "./Kopje";
import { Sparkle } from "./Sparkle";
import { TidePool } from "./TidePool";

export type TimeOfDay = "day" | "dusk" | "night";

export function timeOfDay(at: number): TimeOfDay {
  const hour = new Date(at).getHours();
  if (hour >= 6 && hour < 18) return "day";
  return hour >= 18 && hour < 21 ? "dusk" : "night";
}

/** The drawing's size, from SceneView.swift. */
export const scene = { width: 360, height: 232 };

export interface GroundProps {
  time: TimeOfDay;
  /** Dims a daytime colour to suit the time of day. */
  tone: (colour: string) => string;
}

/** Each creature's home, and the line it stands on there. */
export const habitats = {
  hyrax: { Ground: Kopje, groundY: 170 },
  octopus: { Ground: TidePool, groundY: 198 },
  kangaroo: { Ground: BismuthForest, groundY: 196 },
} satisfies Record<Species, { Ground: ComponentType<GroundProps>; groundY: number }>;

const skies = {
  day: ["var(--sapphire-bright)", "var(--sapphire-pale)"],
  dusk: ["var(--ruby-bright)", "var(--amber-bright)"],
  night: ["var(--amethyst-deep)", "var(--amethyst-dark)"],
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

interface HabitatProps {
  species: Species;
  time: TimeOfDay;
  /** The right edge of what's in view, so the sun or moon can move in from it. */
  visibleRight: number;
}

/** A creature's home. The ground carries on below the scene to fill tall frames. */
export function Habitat({ species, time, visibleRight }: HabitatProps) {
  const { Ground } = habitats[species];
  const sky = useId();
  const tone = (colour: string) => mix(colour, shade, dimming[time]);
  const [top, bottom] = skies[time];
  return (
    <>
      <linearGradient id={sky} x2="0" y2="1">
        <stop stopColor={top} />
        <stop offset="1" stopColor={bottom} />
      </linearGradient>
      <rect width="360" height="232" fill={`url(#${sky})`} />
      <SkyLight time={time} shift={Math.min(0, visibleRight - scene.width)} />

      <Ground time={time} tone={tone} />
    </>
  );
}

function SkyLight({ time, shift }: { time: TimeOfDay; shift: number }) {
  const moved = `translate(${shift} 0)`;
  switch (time) {
    case "day":
      return (
        <g transform={moved}>
          <circle cx="300" cy="48" r="36" fill="var(--citrine-pale)" opacity="0.45" />
          <circle cx="300" cy="48" r="20" fill="var(--citrine-pale)" />
        </g>
      );
    case "dusk":
      return (
        <g transform={moved}>
          <circle cx="292" cy="96" r="48" fill="var(--citrine-pale)" opacity="0.4" />
          <circle cx="292" cy="96" r="28" fill="var(--citrine-mid)" />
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
              fill="var(--citrine-pale)"
            />
          </g>
        </>
      );
  }
}
