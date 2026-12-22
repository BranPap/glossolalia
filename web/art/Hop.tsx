import { useEffect, useId, useRef } from "react";
import type { Mood } from "../engine/mood";
import { prefersReducedMotion } from "./motion";
import { mix, plum, white } from "./colour";
import "./Hop.css";
import { MoonleafShape } from "./Moonleaf";

export type Face = Mood | "eating";

// Drawn on the iOS app's 200 × 172 canvas; see HyraxBody and FaceLayer there.
// Every tone comes from one colour, so a new coat needs only a new base.
const base = "#CE8A6F";
const coat = {
  base,
  soft: mix(base, white, 0.1),
  light: mix(base, white, 0.25),
  lighter: mix(base, white, 0.48),
  dark: mix(base, plum, 0.28),
  darker: mix(base, plum, 0.5),
};
const ink = "#2B1530";
const eyes = [82, 118];
const eyeY = 77;

interface HopProps {
  face: Face;
  label: string;
  halo?: boolean;
  /** Hops each time this number goes up. */
  bites?: number;
}

export function Hop({ face, label, halo = false, bites = 0 }: HopProps) {
  const hopper = useRef<SVGGElement>(null);
  const lastBites = useRef(bites);
  const glow = useId();

  useEffect(() => {
    if (bites > lastBites.current && !prefersReducedMotion()) {
      hopper.current?.animate(
        [
          { transform: "none" },
          { transform: "scale(1.1, 0.9)", offset: 0.11 },
          { transform: "translateY(-26px) scale(0.94, 1.06)", offset: 0.43 },
          { transform: "translateY(0) scale(1.08, 0.92)", offset: 0.71 },
          { transform: "translateY(-5px)", offset: 0.86 },
          { transform: "none" },
        ],
        { duration: 560, easing: "ease-out" },
      );
    }
    lastBites.current = bites;
  }, [bites]);

  return (
    <svg className={`hop hop-${face}`} viewBox="0 0 200 172" role="img" aria-label={label}>
      {halo && (
        <>
          <radialGradient id={glow}>
            <stop offset="0.23" stopColor="var(--ember)" stopOpacity="0.5" />
            <stop offset="0.96" stopColor="var(--ember)" stopOpacity="0" />
          </radialGradient>
          <circle cx="100" cy="100" r="130" fill={`url(#${glow})`} />
        </>
      )}
      <g ref={hopper} className="hop-hopper">
        <g className="hop-breath">
          <Body />
          <Expression face={face} />
          {face === "eating" && (
            <g transform="translate(102 94) scale(18)">
              <MoonleafShape />
            </g>
          )}
        </g>
      </g>
      {face === "sleeping" && (
        <g>
          <text className="hop-z" x="140" y="44" fontSize="14">
            z
          </text>
          <text className="hop-z" x="146" y="44" fontSize="18">
            z
          </text>
        </g>
      )}
    </svg>
  );
}

function Body() {
  return (
    <>
      <ellipse cx="100" cy="160" rx="68" ry="7.5" fill="var(--night-deep)" opacity="0.45" />
      <ellipse cx="100" cy="119" rx="70" ry="42" fill={coat.base} />
      <ellipse cx="100" cy="131" rx="40" ry="26" fill={coat.lighter} />
      {[72, 128].map((x) => (
        <ellipse key={x} cx={x} cy="156" rx="13" ry="6.5" fill={coat.darker} />
      ))}
      {[67, 133].map((x) => (
        <g key={x}>
          <circle cx={x} cy="53" r="9.5" fill={coat.dark} />
          <circle cx={x} cy="54" r="4.6" fill="#E8A3A0" />
        </g>
      ))}
      <ellipse cx="100" cy="81" rx="46" ry="39" fill={coat.soft} />
      {[80, 120].map((x) => (
        <ellipse key={x} cx={x} cy="64" rx="8" ry="3.6" fill={coat.lighter} />
      ))}
      <ellipse cx="100" cy="96" rx="22" ry="15" fill={coat.light} />
      <ellipse cx="100" cy="89" rx="7" ry="4.8" fill={ink} />
      <ellipse cx="97.5" cy="87.6" rx="2" ry="1.2" fill="white" opacity="0.45" />
    </>
  );
}

function Expression({ face }: { face: Face }) {
  const blushes = face === "happy" || face === "content" || face === "eating";
  return (
    <>
      {blushes &&
        [69, 131].map((x) => (
          <ellipse key={x} cx={x} cy="93" rx="8" ry="4.6" fill="#F28F8F" opacity="0.55" />
        ))}
      {eyes.map((x) => (
        <Eye key={x} x={x} face={face} />
      ))}
      <Brows face={face} />
      <Mouth face={face} />
    </>
  );
}

function Eye({ x, face }: { x: number; face: Face }) {
  switch (face) {
    case "content":
    case "hungry": {
      const r = face === "hungry" ? 7.6 : 6;
      return (
        <>
          <circle cx={x} cy={eyeY} r={r} fill={ink} />
          <circle cx={x + r * 0.35} cy={eyeY - r * 0.38} r={r * 0.34} fill="white" />
          <circle cx={x - r * 0.3} cy={eyeY + r * 0.35} r={r * 0.14} fill="white" opacity="0.7" />
        </>
      );
    }
    case "starving": {
      // Droopy: a heavy lid over the top of the eye.
      const r = 5.6;
      return (
        <>
          <circle cx={x} cy={eyeY} r={r} fill={ink} />
          <circle cx={x + r * 0.3} cy={eyeY + r * 0.1} r={r * 0.28} fill="white" opacity="0.8" />
          <ellipse cx={x} cy={eyeY - r * 0.75} rx={r * 1.35} ry={r * 0.9} fill={coat.soft} />
          <Line
            d={`M${x - r * 1.2} ${eyeY - r * 0.05}Q${x} ${eyeY + r * 0.35} ${x + r * 1.2} ${eyeY - r * 0.05}`}
            width={r * 0.35}
          />
        </>
      );
    }
    case "happy":
    case "eating":
      return <Line d={`M${x - 7} ${eyeY + 2}q7-9 14 0`} width={3.6} />;
    case "sleeping":
      return <Line d={`M${x - 7} ${eyeY - 1}q7 6 14 0`} width={3.6} />;
  }
}

function Brows({ face }: { face: Face }) {
  if (face !== "hungry" && face !== "starving") return null;
  const lift = face === "hungry" ? 4 : 5.5;
  return <Line d={`M74 68l14-${lift}M126 68l-14-${lift}`} width={2.6} opacity={0.85} />;
}

function Mouth({ face }: { face: Face }) {
  switch (face) {
    case "content":
      return <Line d="M93 98q7 6.5 14 0" width={2.6} />;
    case "sleeping":
      return <Line d="M95 98q5 6.5 10 0" width={2.6} />;
    case "happy":
      return (
        <>
          <path d="M91 97Q100 110 109 97Z" fill="#6B2F27" />
          <path d="M96.7 97.2h3v4h-3ZM100.3 97.2h3v4h-3Z" fill="white" />
        </>
      );
    case "hungry":
      return <ellipse cx="100" cy="101" rx="4" ry="5" fill="#5A2430" />;
    case "starving":
      return <Line d="M93 103q7-6.5 14 0" width={2.6} />;
    case "eating":
      return <ellipse className="hop-chomp" cx="100" cy="100" rx="7" ry="5.5" fill="#5A2430" />;
  }
}

function Line({ d, width, opacity }: { d: string; width: number; opacity?: number }) {
  return (
    <path d={d} fill="none" stroke={ink} strokeWidth={width} strokeLinecap="round" opacity={opacity} />
  );
}
