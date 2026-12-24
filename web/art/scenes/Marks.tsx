import { ink } from "../colour";

// Placeholder marks that show a verb no pose can, drawn around a character's feet at 0, 0.

/** Hearts that rise over whoever adores something. */
export function RisingHearts() {
  return [[-20, -118, 0], [22, -124, 1], [2, -140, 2]].map(([x, y, i]) => (
    <g key={i} transform={`translate(${x} ${y})`}>
      <g className="scene-rise" style={{ animationDelay: `${-1.07 * i!}s` }}>
        <path
          d="M0 9C-16-2-10-13-4-12Q-1-11 0-7Q1-11 4-12C10-13 16-2 0 9Z"
          fill="var(--ruby-bright)"
          stroke="var(--amber-pale)"
          strokeWidth="1.6"
        />
      </g>
    </g>
  ));
}

/** A magnifying glass, held toward whatever is observed on the right. */
export function Magnifier() {
  return (
    <g transform="translate(44 -58)">
      <g className="scene-bob">
        <path d="M-12 14L-24 30" stroke="var(--wood-dark)" strokeWidth="7" strokeLinecap="round" />
        <circle r="17" fill="var(--sapphire-pale)" opacity="0.7" />
        <circle r="17" fill="none" stroke={ink} strokeWidth="4.5" />
        <path d="M-9-4Q-6-11 1-11" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" />
      </g>
    </g>
  );
}

/** The same, held up toward the sky. */
export const RaisedMagnifier = () => (
  <g transform="translate(2 -38)">
    <Magnifier />
  </g>
);

/** The steps that brought a visitor here from the left. */
export function Footprints() {
  return [-46, -62, -78, -94].map((x, i) => (
    <ellipse
      key={x}
      cx={x}
      cy={i % 2 ? 12 : 3}
      rx="6"
      ry="2.8"
      fill="var(--amber-pale)"
      stroke={ink}
      strokeWidth="1"
      opacity={0.95 - i * 0.18}
    />
  ));
}
