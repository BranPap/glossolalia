import { useId } from "react";
import type { Species } from "../engine/mood";
import { Sparkle } from "./Sparkle";

const shapes = { hyrax: MoonleafShape, octopus: StarPearlShape };
const glows = { hyrax: "#D9F0A0", octopus: "#F3E3FF" };

/** The snack alone, in a 1 × 1 square, for use inside another drawing. */
export function SnackShape({ species }: { species: Species }) {
  const Shape = shapes[species];
  return <Shape />;
}

/** The creature's snack, with its glow. */
export function Snack({ species, size }: { species: Species; size: number }) {
  const glow = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 1 1" overflow="visible" aria-hidden="true">
      <radialGradient id={glow}>
        <stop stopColor={glows[species]} stopOpacity="0.65" />
        <stop offset="0.94" stopColor={glows[species]} stopOpacity="0" />
      </radialGradient>
      <circle cx=".5" cy=".5" r=".8" fill={`url(#${glow})`} />
      <SnackShape species={species} />
    </svg>
  );
}

function MoonleafShape() {
  return (
    <>
      <path d="M.15.85Q.05.1.88.12Q.9.85.15.85Z" fill="#9ED08A" />
      <path d="M.15.85L.8.2" stroke="#E8F7C8" strokeWidth=".06" strokeLinecap="round" />
    </>
  );
}

function StarPearlShape() {
  const shine = useId();
  return (
    <>
      <radialGradient id={shine} cx=".35" cy=".3" r=".714">
        <stop stopColor="#FFFFFF" />
        <stop offset=".5" stopColor="#E9D6F7" />
        <stop offset="1" stopColor="#B99AD8" />
      </radialGradient>
      <circle cx=".5" cy=".5" r=".35" fill={`url(#${shine})`} />
      <g transform="translate(.76 .24) scale(.16 .2)">
        <Sparkle />
      </g>
    </>
  );
}
