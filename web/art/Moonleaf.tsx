import { useId } from "react";

/** The leaf alone, in a 1 × 1 square, for use inside another drawing. */
export function MoonleafShape() {
  return (
    <>
      <path d="M.15.85Q.05.1.88.12Q.9.85.15.85Z" fill="#9ED08A" />
      <path d="M.15.85L.8.2" stroke="#E8F7C8" strokeWidth=".06" strokeLinecap="round" />
    </>
  );
}

/** Hop's snack, with its glow. */
export function Moonleaf({ size }: { size: number }) {
  const glow = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 1 1" overflow="visible" aria-hidden="true">
      <radialGradient id={glow}>
        <stop stopColor="#D9F0A0" stopOpacity="0.65" />
        <stop offset="0.94" stopColor="#D9F0A0" stopOpacity="0" />
      </radialGradient>
      <circle cx=".5" cy=".5" r=".8" fill={`url(#${glow})`} />
      <MoonleafShape />
    </svg>
  );
}
