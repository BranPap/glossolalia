import { type ReactNode, useId } from "react";
import { type SnackId, snackIdOf } from "../content";
import type { Species } from "../engine/mood";
import { BismuthCrystal } from "./BismuthForest";
import { Sparkle } from "./Sparkle";

const drawings: Record<SnackId, { Shape: () => ReactNode; glow: string }> = {
  ambrosia: { Shape: AmbrosiaShape, glow: "#FFE08A" },
  moonleaf: { Shape: MoonleafShape, glow: "#D9F0A0" },
  starPearl: { Shape: StarPearlShape, glow: "#F3E3FF" },
  bismuthBark: { Shape: BismuthBarkShape, glow: "#BDF0EE" },
};

/** The snack alone, in a 1 × 1 square, for use inside another drawing. */
export function SnackShape({ species }: { species: Species }) {
  const { Shape } = drawings[snackIdOf(species)];
  return <Shape />;
}

/** The creature's snack, with its glow. */
export function Snack({ species, size }: { species: Species; size: number }) {
  const glow = useId();
  const color = drawings[snackIdOf(species)].glow;
  return (
    <svg width={size} height={size} viewBox="0 0 1 1" overflow="visible" aria-hidden="true">
      <radialGradient id={glow}>
        <stop stopColor={color} stopOpacity="0.65" />
        <stop offset="0.94" stopColor={color} stopOpacity="0" />
      </radialGradient>
      <circle cx=".5" cy=".5" r=".8" fill={`url(#${glow})`} />
      <SnackShape species={species} />
    </svg>
  );
}

/** A golden morsel, with honey running over the top. */
function AmbrosiaShape() {
  const shine = useId();
  return (
    <>
      <linearGradient id={shine} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#FFE9A8" />
        <stop offset="1" stopColor="#E9A23B" />
      </linearGradient>
      <rect x=".14" y=".24" width=".72" height=".62" rx=".2" fill={`url(#${shine})`} />
      <path
        d="M.14.46Q.12.2.36.2H.66Q.88.2.86.48Q.85.6.77.6Q.7.6.69.5Q.68.44.62.44Q.56.44.56.54V.64Q.55.73.48.73Q.41.73.4.64V.52Q.39.44.33.45Q.28.46.27.52Q.25.58.2.57Q.14.56.14.46Z"
        fill="#C9701E"
      />
      <path d="M.28.31Q.4.27.54.29" stroke="#FFE9A8" strokeWidth=".06" strokeLinecap="round" fill="none" />
      <g transform="translate(.82 .2) scale(.16 .2)">
        <Sparkle fill="#FFFFFF" />
      </g>
    </>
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

function BismuthBarkShape() {
  return (
    <>
      <path d="M.06.5L.92.4L.96.72L.1.84Z" fill="#6E4E3A" />
      <path d="M.06.5L.92.4L.93.5L.07.6Z" fill="#8A664C" />
      {[
        [0.28, 0.46, 0.17, 12],
        [0.53, 0.4, 0.21, 32],
        [0.76, 0.42, 0.15, 52],
      ].map(([x, y, r, turn], i) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${turn}) scale(${r})`}>
          <BismuthCrystal first={i} />
        </g>
      ))}
    </>
  );
}
