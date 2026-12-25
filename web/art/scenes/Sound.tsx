import type { ComponentType } from "react";
import type { Coat } from "../colour";
import { chaosInstruments } from "./Instruments";

export interface Thing {
  Art: ComponentType<{ coat: Coat }>;
  /** The colour when the sentence doesn't name one. */
  natural: string;
}

/** An upright piano, its keys toward the player on its left. Drawn from its feet at 0, 0. */
function Piano({ coat }: { coat: Coat }) {
  return (
    <>
      <path d="M-44-34V-3M40-20V-3" stroke={coat.darker} strokeWidth="7" strokeLinecap="round" />
      <rect x="-22" y="-92" width="66" height="86" rx="5" fill={coat.base} />
      <rect x="-27" y="-98" width="76" height="10" rx="4" fill={coat.soft} />
      <rect x="-14" y="-80" width="50" height="26" rx="4" fill={coat.dark} />
      <rect x="-8" y="-78" width="24" height="20" rx="2" fill="var(--amber-pale)" />
      <path d="M-4-73h16M-4-68h16M-4-63h10" stroke="var(--slate-mid)" strokeWidth="1.4" />
      <path d="M-14-28H36V-14H-14Z" fill={coat.dark} opacity="0.6" />
      <path d="M-52-46H-14V-32H-48Q-52-32-52-37Z" fill={coat.soft} />
      <path d="M-50-50H-14V-44H-50Z" fill="var(--amber-pale)" />
      {[-44, -38, -29, -23, -17].map((x) => (
        <rect key={x} x={x} y="-50" width="3" height="3.6" fill="var(--ink-black)" />
      ))}
    </>
  );
}

const Note = ({ isPair }: { isPair: boolean }) =>
  isPair ? (
    <>
      <ellipse cx="-7" cy="6" rx="5" ry="3.8" transform="rotate(-20 -7 6)" />
      <ellipse cx="8" cy="3" rx="5" ry="3.8" transform="rotate(-20 8 3)" />
      <path d="M-4 6V-12L11-15V3" fill="none" stroke="currentColor" strokeWidth="3" />
    </>
  ) : (
    <>
      <ellipse cy="6" rx="5.4" ry="4" transform="rotate(-20 0 6)" />
      <path d="M4 5V-14Q6-7 12-5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
    </>
  );

/** Notes that rise from an instrument at 0, 0. */
export function RisingNotes() {
  return (
    <g className="scene-notes">
      {[[-14, -8, 0], [16, -26, 1], [-4, -48, 2], [26, -62, 3]].map(([x, y, i]) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className="scene-rise" style={{ animationDelay: `${-0.8 * i!}s` }}>
            <Note isPair={i! % 2 === 1} />
          </g>
        </g>
      ))}
    </g>
  );
}

const staveY = (x: number) => Math.sin(x / 34) * 9;
const stave = Array.from({ length: 24 }, (_, i) => i * 10 - 115);

/** Music in the air: notes along a ribbon of stave, around 0, 0. */
function Music({ coat }: { coat: Coat }) {
  return (
    <g style={{ color: coat.base, fill: coat.base }}>
      <path
        d={`M${stave.map((x) => `${x} ${staveY(x)}`).join("L")}`}
        fill="none"
        stroke="var(--amber-pale)"
        strokeWidth="36"
        opacity="0.9"
      />
      <g fill="none" stroke={coat.light} strokeWidth="1.5" opacity="0.6">
        {[-12, -6, 0, 6, 12].map((line) => (
          <path key={line} d={`M${stave.map((x) => `${x} ${staveY(x) + line}`).join("L")}`} />
        ))}
      </g>
      {[-88, -48, -6, 36, 78].map((x, i) => (
        <g key={x} transform={`translate(${x} ${staveY(x) - 2 + (i % 2) * 5})`}>
          <g className="scene-bob" style={{ animationDelay: `${-0.25 * i}s` }}>
            <Note isPair={i % 2 === 0} />
          </g>
        </g>
      ))}
    </g>
  );
}

/** One song: a sheet of its music with notes coming off it, around 0, 0. */
function Song({ coat }: { coat: Coat }) {
  return (
    <>
      <g transform="rotate(-6)">
        <path d="M-34-32H24L36-20V32H-34Z" fill="var(--amber-pale)" stroke={coat.dark} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M24-32V-20H36Z" fill={coat.lighter} stroke={coat.dark} strokeWidth="2" strokeLinejoin="round" />
        <path d="M-26-16H18M-26-10H26M-26-4H26M-26 8H26M-26 14H26M-26 20H26" stroke={coat.light} strokeWidth="1.4" />
      </g>
      <g style={{ color: coat.base, fill: coat.base }}>
        {[[-16, -10, false], [10, -14, true], [-6, 12, true], [18, 10, false], [-54, -8, true], [56, -16, false]].map(([x, y, isPair], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g className="scene-bob" style={{ animationDelay: `${-0.25 * i}s` }}>
              <Note isPair={isPair as boolean} />
            </g>
          </g>
        ))}
      </g>
    </>
  );
}

const beats = [16, 34, 22, 46, 28, 46, 22, 34, 16];

/** A rhythm: bars that jump to a beat, around 0, 0. */
function Rhythm({ coat }: { coat: Coat }) {
  return (
    <>
      <ellipse className="scene-pulse" rx="78" ry="34" fill="none" stroke={coat.light} strokeWidth="3" />
      <ellipse
        className="scene-pulse scene-pulse-late"
        rx="78"
        ry="34"
        fill="none"
        stroke={coat.light}
        strokeWidth="3"
      />
      {beats.map((height, i) => (
        <rect
          key={i}
          className="scene-beat"
          style={{ animationDelay: `${-0.2 * (i % 4)}s` }}
          x={(i - 4) * 14 - 4}
          y={-height / 2}
          width="8"
          height={height}
          rx="4"
          fill={i % 2 ? coat.base : coat.lighter}
        />
      ))}
    </>
  );
}

/** A guitar on a stand, its strings toward the player on its left. Drawn from its feet at 0, 0. */
function Guitar({ coat }: { coat: Coat }) {
  return (
    <>
      <path d="M-20 0L0-34L24 0" fill="none" stroke="var(--slate-dark)" strokeWidth="5" strokeLinecap="round" />
      <g transform="rotate(8 0 -40)">
        <rect x="-4.5" y="-112" width="9" height="56" fill={coat.darker} />
        <path d="M-7-126H7L6-110H-6Z" fill={coat.dark} />
        <path d="M-10-122h4M-10-115h4M6-122h4M6-115h4" stroke="var(--citrine-mid)" strokeWidth="3" />
        <path d="M0-72C-22-74-22-52-15-48C-34-42-32-8 0-8S34-42 15-48C22-52 22-74 0-72Z" fill={coat.base} stroke={coat.dark} strokeWidth="3" />
        <circle cy="-46" r="8.5" fill={coat.darker} />
        <path d="M-10-22H10" stroke={coat.darker} strokeWidth="5" strokeLinecap="round" />
        <path d="M-2.4-122V-22M0-122V-22M2.4-122V-22" stroke="var(--amber-pale)" strokeWidth="0.9" />
      </g>
    </>
  );
}

/** Things a character can listen to, by their word. */
export const sounds: Record<string, Thing> = {
  música: { Art: Music, natural: "var(--amethyst-dark)" },
  canción: { Art: Song, natural: "var(--amethyst-dark)" },
  ritmo: { Art: Rhythm, natural: "var(--citrine-mid)" },
};

/** Things a character can play, by their word. */
export const instruments: Record<string, Thing> = {
  piano: { Art: Piano, natural: "var(--wood-dark)" },
  guitarra: { Art: Guitar, natural: "var(--wood)" },
  ...chaosInstruments,
};
