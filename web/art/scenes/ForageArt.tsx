import { type ReactNode, useId } from "react";
import type { ScenePart } from "../../engine/expedition";
import { coatFrom } from "../colour";
import { AmbrosiaShape } from "../Snack";
import { Sparkle } from "../Sparkle";
import { backdrops } from "./Backdrops";
import { objects } from "./Objects";
import { paint } from "./paint";
import { instruments } from "./Sound";

// Placeholders, like the rest of the scenes, until the artist's.

const things = { ...objects, ...instruments };

/** Narrow things are bitten further in. */
const biteShift: Record<string, number> = { guitarra: 16, "la naranja": 8 };

export const canForageFor = ({ id }: ScenePart) => id in things;

/** The clearing where the player meets the statue, then finds the bush. */
export function Clearing({ shows, children }: { shows: "statue" | "bush"; children: ReactNode }) {
  const { Art, natural } = backdrops.bosque!;
  return (
    <svg className="scene-art" viewBox="0 0 360 240" aria-hidden="true">
      <Art coat={paint(undefined, natural)} />
      <g transform="translate(232 222)">{shows === "statue" ? <Statue /> : <Bush />}</g>
      {children}
    </svg>
  );
}

const stone = coatFrom("var(--slate-bright)");

function Statue() {
  return (
    <>
      <ellipse rx="72" ry="8" fill="var(--ink-black)" opacity="0.28" />
      <rect x="-60" y="-22" width="120" height="22" rx="4" fill={stone.darker} />
      <rect x="-50" y="-44" width="100" height="24" rx="4" fill={stone.dark} />
      <path d="M-42-44Q-44-92-20-98H20Q44-92 42-44Z" fill={stone.base} />
      <path d="M20-98Q44-92 42-44H22Z" fill={stone.dark} />
      <rect x="-31" y="-172" width="62" height="78" rx="24" fill={stone.soft} />
      <path d="M8-172Q31-171 31-146V-118Q31-95 8-94Q20-132 8-172Z" fill={stone.dark} />
      <path d="M-21-142H-6M6-142H21" stroke={stone.darker} strokeWidth="6" strokeLinecap="round" />
      <path d="M0-138L-6-120H4" fill="none" stroke={stone.darker} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-10-108H10" stroke={stone.darker} strokeWidth="4" strokeLinecap="round" />
    </>
  );
}

const leaves = coatFrom("var(--emerald-dark)");
const clumps = [[-84, -58, 46], [84, -56, 44], [-52, -122, 48], [54, -122, 48], [0, -146, 48], [0, -72, 66]] as const;
const sprigs = [[-104, -76], [-66, -150], [-30, -176], [22, -178], [72, -152], [108, -78], [-20, -28], [30, -104], [-34, -108], [92, -30], [-90, -26]] as const;

function Bush() {
  return (
    <>
      <ellipse rx="120" ry="9" fill="var(--ink-black)" opacity="0.28" />
      {clumps.map(([x, y, r]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r={r + 4} fill={leaves.darker} />
      ))}
      <rect x="-112" y="-56" width="224" height="58" rx="26" fill={leaves.darker} />
      {clumps.map(([x, y, r]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill={leaves.base} />
      ))}
      <rect x="-106" y="-56" width="212" height="54" rx="24" fill={leaves.base} />
      {sprigs.map(([x, y]) => (
        <path key={`${x} ${y}`} d={`M${x} ${y}q-12-4-12-14q12 0 12 14q0-14 12-14q0 10-12 14Z`} fill={leaves.light} />
      ))}
    </>
  );
}

/**
 * Something on the bush. "found" is the ambrosia losing its disguise, and "bitten" is a thing that
 * wasn't ambrosia.
 */
export function ForageItem({ part, state }: { part: ScenePart; state: "found" | "bitten" | null }) {
  const { Art, natural } = things[part.id]!;
  const bite = useId();
  const thing = <Art coat={paint(part.colour, natural)} />;
  return (
    <svg className={`forage-thing ${state ?? ""}`} viewBox="-60 -118 120 130" aria-hidden="true">
      {state === "bitten" ? (
        <>
          <mask id={bite} maskUnits="userSpaceOnUse" x="-60" y="-118" width="120" height="130">
            <rect x="-60" y="-118" width="120" height="130" fill="white" />
            <g className="forage-bite" transform={`translate(${biteShift[part.id] ?? 0} 0)`}>
              {[[-34, -58], [-20, -46], [-14, -29], [-36, -36]].map(([x, y]) => (
                <circle key={x} cx={x} cy={y} r="13" fill="black" />
              ))}
            </g>
          </mask>
          <g mask={`url(#${bite})`}>{thing}</g>
        </>
      ) : (
        <g className="forage-disguise">{thing}</g>
      )}
      {state === "found" && (
        <g className="forage-ambrosia">
          <g transform="translate(-42 -92) scale(84)">
            <AmbrosiaShape />
          </g>
          {[[-46, -82, 11], [44, -28, 9], [38, -100, 8]].map(([x, y, size]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
              <Sparkle />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
