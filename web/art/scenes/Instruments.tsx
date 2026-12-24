import type { ReactNode } from "react";
import type { Coat } from "../colour";
import type { Thing } from "./Sound";

// Placeholder drawings of the instruments in Instruments of Chaos 1. Each is drawn from its feet at
// 0, 0, on a stand if it can't stand up, with its left side where a player's hands reach: around -35, -54.

const Stand = ({ children }: { children: ReactNode }) => (
  <>
    <path d="M-20 0L0-14L20 0M0-14V-62" fill="none" stroke="var(--slate-dark)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    {children}
  </>
);

/** Any instrument: a closed case with a note on it, so it isn't one in particular. */
function InstrumentCase({ coat }: { coat: Coat }) {
  return (
    <>
      <path d="M-10-92Q-10-102 0-102T10-92" fill="none" stroke={coat.darker} strokeWidth="5" />
      <path d="M0-94C-20-94-24-80-20-66C-44-58-46-2-22-2H22C46-2 44-58 20-66C24-80 20-94 0-94Z" fill={coat.base} stroke={coat.dark} strokeWidth="4" />
      <path d="M-36-34h7v10h-7ZM29-34h7v10h-7Z" fill="var(--citrine-mid)" />
      <g fill="none" stroke={coat.lighter} strokeWidth="5" strokeLinecap="round">
        <path d="M6-26V-56Q8-46 17-43" />
        <ellipse cx="0" cy="-24" rx="5" ry="3.5" fill={coat.lighter} />
      </g>
    </>
  );
}

function Saxophone({ coat }: { coat: Coat }) {
  const keys = [[-13, -72], [-11, -60], [-9, -48], [-7, -36]] as const;
  return (
    <Stand>
      <path d="M-42-92L-26-98Q-16-98-14-84" fill="none" stroke={coat.dark} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-42-92L-33-95" stroke="var(--ink-black)" strokeWidth="8" strokeLinecap="round" />
      <path d="M-20-86H-9L2-26Q5-16 13-17Q20-18 19-30L15-56L41-62Q36-44 36-28Q34-2 11-2Q-10-3-13-24Z" fill={coat.base} stroke={coat.dark} strokeWidth="2.5" strokeLinejoin="round" />
      <ellipse cx="28" cy="-59" rx="14" ry="5" transform="rotate(-13 28 -59)" fill={coat.darker} />
      {keys.map(([x, y]) => (
        <circle key={y} cx={x} cy={y} r="4" fill={coat.lighter} stroke={coat.dark} strokeWidth="1.5" />
      ))}
    </Stand>
  );
}

function Harp({ coat }: { coat: Coat }) {
  return (
    <>
      <g stroke="var(--amber-pale)" strokeWidth="1.5">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path key={i} d={`M${-26 + i * 9} ${-94 + i * 3}V${-12 - i * 9}`} />
        ))}
      </g>
      <path d="M-36-8L38-82" stroke={coat.base} strokeWidth="12" strokeLinecap="round" />
      <path d="M-36-8V-104" stroke={coat.dark} strokeWidth="8" strokeLinecap="round" />
      <path d="M-36-104Q-20-116-6-98T38-84" fill="none" stroke={coat.soft} strokeWidth="9" strokeLinecap="round" />
      <path d="M-46-3H-6" stroke={coat.darker} strokeWidth="8" strokeLinecap="round" />
    </>
  );
}

function Trumpet({ coat }: { coat: Coat }) {
  return (
    <Stand>
      <path d="M-12-70V-84M0-70V-84M12-70V-84" stroke={coat.darker} strokeWidth="5" strokeLinecap="round" />
      <rect x="-24" y="-68" width="48" height="20" rx="10" fill="none" stroke={coat.dark} strokeWidth="6" />
      <path d="M-17-74h10v32h-10ZM-5-74H5v32H-5ZM7-74h10v32H7Z" fill={coat.soft} stroke={coat.dark} strokeWidth="1.5" />
      <path d="M-48-68H26Q42-68 50-88V-48Q42-62 26-62H-48Z" fill={coat.base} />
      <ellipse cx="50" cy="-68" rx="5" ry="20" fill={coat.darker} />
      <path d="M-50-71v12" stroke={coat.dark} strokeWidth="6" strokeLinecap="round" />
    </Stand>
  );
}

function Violin({ coat }: { coat: Coat }) {
  return (
    <Stand>
      <g transform="rotate(-10 0 -40)">
        <rect x="-3.5" y="-108" width="7" height="48" fill="var(--ink-black)" />
        <path d="M-5-104Q-8-118 2-118Q9-116 5-104Z" fill={coat.dark} />
        <path d="M0-76C-22-77-24-60-15-51Q-9-45-16-38C-30-28-22-8 0-8S30-28 16-38Q9-45 15-51C24-60 22-77 0-76Z" fill={coat.base} stroke={coat.dark} strokeWidth="3" />
        <path d="M-10-50q-5 6 0 12M10-50q5 6 0 12" fill="none" stroke={coat.darker} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M-5-34H5L3-14H-3Z" fill="var(--ink-black)" />
        <path d="M-1.8-110V-30M1.8-110V-30" stroke="var(--amber-pale)" strokeWidth="0.9" />
      </g>
      <path d="M-46-46L42-66" stroke={coat.darker} strokeWidth="4" strokeLinecap="round" />
      <path d="M-42-42L41-61" stroke="var(--amber-pale)" strokeWidth="1.6" />
    </Stand>
  );
}

function Flute({ coat }: { coat: Coat }) {
  return (
    <Stand>
      <g transform="translate(0 -64) rotate(-12)">
        <rect x="-56" y="-5" width="112" height="10" rx="4" fill={coat.base} stroke={coat.dark} strokeWidth="1.5" />
        <path d="M-32-6v12M36-6v12" stroke={coat.darker} strokeWidth="4" />
        <ellipse cx="-44" cy="-2" rx="5" ry="2.6" fill={coat.darker} />
        {[-20, -10, 0, 10, 20, 28].map((x) => (
          <circle key={x} cx={x} cy="-3" r="3.6" fill={coat.lighter} stroke={coat.dark} strokeWidth="1.2" />
        ))}
      </g>
    </Stand>
  );
}

// Their natural colours avoid the taught ones, so plain "la trompeta" isn't "la trompeta amarilla".
export const chaosInstruments: Record<string, Thing> = {
  instrumento: { Art: InstrumentCase, natural: "var(--wood-dark)" },
  saxofón: { Art: Saxophone, natural: "var(--citrine-deep)" },
  arpa: { Art: Harp, natural: "var(--citrine-deep)" },
  trompeta: { Art: Trumpet, natural: "var(--citrine-deep)" },
  violín: { Art: Violin, natural: "var(--wood)" },
  flauta: { Art: Flute, natural: "var(--slate-bright)" },
};
