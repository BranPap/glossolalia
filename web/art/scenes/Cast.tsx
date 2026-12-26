import type { ComponentType } from "react";
import { type Coat, ink } from "../colour";

// Placeholder drawings, until the artist's. Each character is drawn around its feet at
// 0, 0, about 120 tall, and takes its main colour as a coat.

export interface CharacterProps {
  coat: Coat;
  /** Eyes closed, enjoying the sound. */
  isListening: boolean;
}

interface Character {
  Body: ComponentType<CharacterProps>;
  /** The main colour when the sentence doesn't name one. */
  natural: string;
  /** What the hands or paws that play an instrument are coloured, if not the coat. */
  hands?: string;
  /** How many of them reach for the keys: two, unless it's a snake. */
  handCount?: 1 | 2;
}

function Face({ x = 0, y, gap, isListening, r = 3.4 }: {
  x?: number;
  y: number;
  gap: number;
  isListening: boolean;
  r?: number;
}) {
  return (
    <>
      {[-gap, gap].map((side) => (
        <g key={side} transform={`translate(${x + side} ${y})`}>
          {isListening ? (
            <path d="M-4.5 1q4.5-6 9 0" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
          ) : (
            <>
              <circle r={r} fill={ink} />
              <circle cx={r * 0.35} cy={-r * 0.4} r={r * 0.36} fill="white" />
            </>
          )}
          <ellipse cx={Math.sign(side) * 4} cy="8" rx="4.2" ry="2.4" fill="var(--blush)" opacity="0.55" />
        </g>
      ))}
    </>
  );
}

/** Eyes alone, for eyes on stalks, where cheeks would float in the air. */
function Eyes({ y, gap, isListening }: { y: number; gap: number; isListening: boolean }) {
  return [-gap, gap].map((x) =>
    isListening ? (
      <path key={x} d={`M${x - 4.5} ${y + 1}q4.5-6 9 0`} fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
    ) : (
      <g key={x}>
        <circle cx={x} cy={y} r="4.4" fill={ink} />
        <circle cx={x + 1.5} cy={y - 1.8} r="1.6" fill="white" />
      </g>
    ),
  );
}

function Smile({ x = 0, y, w = 5 }: { x?: number; y: number; w?: number }) {
  return (
    <path
      d={`M${x - w} ${y}q${w} ${w * 1.1} ${w * 2} 0`}
      fill="none"
      stroke={ink}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  );
}

const womanSkin = "var(--skin-mid)";
const manSkin = "var(--skin-light)";
const mermaidSkin = "var(--skin-dark)";
const singerSkin = "var(--skin-dark)";
const personSkin = "var(--skin-mid)";

function Woman({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path d="M-8-14V-3M8-14V-3" stroke={womanSkin} strokeWidth="7" strokeLinecap="round" />
      <path d="M-14-1h11M3-1h11" stroke="var(--ruby-deep)" strokeWidth="6" strokeLinecap="round" />
      <path d="M-21-92Q-34-60-25-46H25Q34-60 21-92Z" fill="var(--ink-black)" />
      <path d="M-13-62Q0-68 13-62L18-40 28-13Q0-5-28-13L-18-40Z" fill={coat.base} />
      <path d="M-18-40Q0-34 18-40L20-35Q0-29-20-35Z" fill={coat.dark} />
      <rect x="-5" y="-70" width="10" height="10" rx="4" fill={womanSkin} />
      <circle cy="-85" r="21" fill={womanSkin} />
      <path d="M-22-83Q-24-110 0-110T22-83Q14-86 8-99Q-4-88-22-83Z" fill="var(--ink-black)" />
      <circle cx="16" cy="-105" r="5" fill="var(--citrine-mid)" />
      <Face y={-84} gap={8} isListening={isListening} />
      <Smile y={-74} />
    </>
  );
}

function Man({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path d="M-9-34V-6M9-34V-6" stroke="var(--slate-dark)" strokeWidth="14" strokeLinecap="round" />
      <path d="M-17-1h13M4-1h13" stroke="var(--amber-deep)" strokeWidth="7" strokeLinecap="round" />
      <path d="M-22-60Q0-72 22-60L20-26Q0-20-20-26Z" fill={coat.base} />
      <path d="M0-62V-24" stroke={coat.dark} strokeWidth="2" />
      <circle cy="-88" r="21" fill={manSkin} />
      <path d="M-21-86Q-20-64 0-64T21-86Q12-78 0-78T-21-86Z" fill="var(--amber-deep)" />
      <path d="M-22-88Q-24-112 0-112T22-88Q18-100 0-101T-22-88Z" fill="var(--amber-deep)" />
      <Face y={-89} gap={8} isListening={isListening} />
      <path d="M-5-75q5 5 10 0Z" fill="var(--amber-pale)" />
    </>
  );
}

/** Someone with no sign of being a man or a woman, for "la persona". */
function Person({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path d="M-9-34V-6M9-34V-6" stroke="var(--sapphire-dark)" strokeWidth="13" strokeLinecap="round" />
      <path d="M-17-1h13M4-1h13" stroke="var(--amber-pale)" strokeWidth="7" strokeLinecap="round" />
      <path d="M-21-60Q0-72 21-60L22-25Q0-19-22-25Z" fill={coat.base} />
      <path d="M-12-31h24l-3-12h-18Z" fill={coat.dark} />
      <path d="M-15-62Q0-46 15-62Q0-74-15-62Z" fill={coat.lighter} />
      <path d="M-23-88Q-25-112 0-112T23-88Q24-76 19-70H-19Q-24-76-23-88Z" fill="var(--ink-black)" />
      <circle cy="-86" r="20" fill={personSkin} />
      <path d="M-21-86Q-20-108 2-107T21-86Q17-95 9-98Q-6-90-21-86Z" fill="var(--ink-black)" />
      <Face y={-85} gap={8} isListening={isListening} />
      <Smile y={-75} />
    </>
  );
}

const wool = [
  [-26, -50, 15], [-30, -34, 15], [-20, -20, 15], [0, -16, 16], [20, -20, 15],
  [30, -34, 15], [26, -50, 15], [10, -58, 16], [-10, -58, 16],
] as const;

function Sheep({ coat, isListening }: CharacterProps) {
  const face = "var(--amber-pale)";
  return (
    <>
      <path d="M-14-12V-3M14-12V-3" stroke="var(--slate-dark)" strokeWidth="9" strokeLinecap="round" />
      {wool.map(([x, y, r]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill={coat.dark} />
      ))}
      <ellipse cy="-38" rx="33" ry="25" fill={coat.base} />
      {[[-16, -30], [2, -26], [18, -34]].map(([x, y]) => (
        <path
          key={x}
          d={`M${x! - 5} ${y}q5 6 10 0`}
          fill="none"
          stroke={coat.light}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      ))}
      <ellipse cx="-24" cy="-78" rx="11" ry="5.5" transform="rotate(-18 -24 -78)" fill={face} />
      <ellipse cx="24" cy="-78" rx="11" ry="5.5" transform="rotate(18 24 -78)" fill={face} />
      <ellipse cy="-74" rx="19" ry="22" fill={face} />
      {[[-13, -92], [0, -98], [13, -92]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="11" fill={coat.base} />
      ))}
      <Face y={-76} gap={8} isListening={isListening} />
      <path d="M-3-65h6l-3 3Z" fill={ink} />
      <Smile y={-60} w={4} />
    </>
  );
}

function Mermaid({ coat, isListening }: CharacterProps) {
  const hair = "var(--ruby-bright)";
  return (
    <>
      <ellipse cx="-2" cy="-7" rx="38" ry="12" fill="var(--slate-mid)" />
      <ellipse cx="-6" cy="-12" rx="28" ry="8" fill="var(--slate-bright)" />
      <path d="M-22-98Q-42-60-24-36Q0-28 24-36Q40-62 22-98Z" fill={hair} />
      <path
        className="scene-tail"
        d="M-16-58Q0-64 16-58Q24-34 34-22Q44-10 58-22Q56-34 66-42Q68-30 76-26Q66-18 64-6Q42 6 20-4Q-20-10-16-58Z"
        fill={coat.base}
      />
      {[[-4, -48], [8, -46], [-2, -36], [10, -34], [6, -22], [20, -18]].map(([x, y]) => (
        <path
          key={`${x} ${y}`}
          d={`M${x! - 5} ${y}q5 6 10 0`}
          fill="none"
          stroke={coat.lighter}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      ))}
      {isListening && (
        <path
          d="M-14-60Q-24-46-20-30M14-60Q26-52 20-40"
          stroke={mermaidSkin}
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
      )}
      <rect x="-5" y="-70" width="10" height="12" rx="4" fill={mermaidSkin} />
      <circle cy="-86" r="21" fill={mermaidSkin} />
      <path d="M-23-80Q-26-112 0-112T23-80Q16-92 4-101Q-8-90-23-80Z" fill={hair} />
      <path d="M12-108l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1Z" fill="var(--citrine-mid)" />
      <Face y={-85} gap={8} isListening={isListening} />
      <Smile y={-75} />
    </>
  );
}

function Dog({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path
        className="scene-wag"
        d="M22-16Q42-20 40-40"
        fill="none"
        stroke={coat.dark}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path d="M-20-6Q-28-56 0-60T20-6Q0 0-20-6Z" fill={coat.base} />
      <ellipse cy="-26" rx="11" ry="17" fill={coat.lighter} />
      <ellipse cx="-13" cy="-4" rx="11" ry="6" fill={coat.soft} />
      <ellipse cx="13" cy="-4" rx="11" ry="6" fill={coat.soft} />
      <ellipse cy="-76" rx="26" ry="23" fill={coat.soft} />
      <path d="M-20-94Q-38-92-34-62Q-24-56-20-72ZM20-94Q38-92 34-62Q24-56 20-72Z" fill={coat.darker} />
      <ellipse cy="-67" rx="13" ry="10" fill={coat.lighter} />
      <ellipse cy="-72" rx="5" ry="3.6" fill={ink} />
      <Face y={-80} gap={10} isListening={isListening} />
      <Smile y={-65} w={4.5} />
    </>
  );
}

function Frog({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path d="M-24-22Q-46-12-34-3H-12ZM24-22Q46-12 34-3H12Z" fill={coat.dark} />
      <ellipse cy="-22" rx="27" ry="21" fill={coat.base} />
      <ellipse cy="-17" rx="17" ry="14" fill={coat.lighter} />
      <path d="M-14-6V-3M14-6V-3" stroke={coat.dark} strokeWidth="9" strokeLinecap="round" />
      <circle cx="-15" cy="-62" r="11" fill={coat.base} />
      <circle cx="15" cy="-62" r="11" fill={coat.base} />
      <ellipse cy="-47" rx="30" ry="19" fill={coat.base} />
      <Face y={-62} gap={15} isListening={isListening} r={4.6} />
      <Smile y={-44} w={13} />
    </>
  );
}

function Cat({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path
        className="scene-wag scene-slow"
        d="M20-12Q46-10 42-36Q40-48 48-52"
        fill="none"
        stroke={coat.dark}
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path d="M-18-5Q-26-54 0-58T18-5Q0 0-18-5Z" fill={coat.base} />
      <path d="M-17-34q8 4 13 0M17-34q-8 4-13 0M-19-22q8 4 13 0M19-22q-8 4-13 0" stroke={coat.dark} strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="-11" cy="-4" rx="9" ry="5" fill={coat.lighter} />
      <ellipse cx="11" cy="-4" rx="9" ry="5" fill={coat.lighter} />
      <path d="M-24-80L-23-106L-6-94ZM24-80L23-106L6-94Z" fill={coat.base} />
      <path d="M-20-86L-19-99L-10-92ZM20-86L19-99L10-92Z" fill="var(--pink)" />
      <ellipse cy="-76" rx="26" ry="21" fill={coat.base} />
      <path d="M-6-96l2 9M0-97v10M6-96l-2 9" stroke={coat.dark} strokeWidth="3" strokeLinecap="round" />
      <ellipse cy="-68" rx="11" ry="8" fill={coat.lighter} />
      <path d="M-3.5-73h7l-3.5 4Z" fill="var(--ruby-bright)" />
      <Face y={-79} gap={11} isListening={isListening} />
      <path d="M-14-70l-16-3M-14-66l-16 2M14-70l16-3M14-66l16 2" stroke={coat.darker} strokeWidth="1.4" strokeLinecap="round" />
      <Smile y={-67} w={4} />
    </>
  );
}

function Otter({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path className="scene-tail" d="M12-14Q36-16 54-3Q34 4 10-2Z" fill={coat.dark} />
      <path d="M-18-4Q-27-40-16-66H16Q27-40 18-4Q0 1-18-4Z" fill={coat.base} />
      <path d="M-11-8Q-16-40-9-62H9Q16-40 11-8Q0-4-11-8Z" fill={coat.lighter} />
      <ellipse cx="-12" cy="-3" rx="11" ry="5" fill={coat.dark} />
      <ellipse cx="12" cy="-3" rx="11" ry="5" fill={coat.dark} />
      {isListening && (
        <path d="M-18-48Q-14-36-5-38M18-48Q14-36 5-38" stroke={coat.dark} strokeWidth="7" fill="none" strokeLinecap="round" />
      )}
      <circle cx="-20" cy="-94" r="6" fill={coat.dark} />
      <circle cx="20" cy="-94" r="6" fill={coat.dark} />
      <ellipse cy="-82" rx="25" ry="20" fill={coat.base} />
      <ellipse cy="-74" rx="15" ry="10" fill={coat.lighter} />
      <ellipse cy="-79" rx="5.5" ry="4" fill={ink} />
      <Face y={-87} gap={10} isListening={isListening} />
      <path d="M-13-73l-13 0M-13-70l-12 4M13-73l13 0M13-70l12 4" stroke={coat.darker} strokeWidth="1.4" strokeLinecap="round" />
      <Smile y={-71} w={4.5} />
    </>
  );
}

function Phoenix({ coat, isListening }: CharacterProps) {
  const flame = "var(--citrine-pale)";
  return (
    <>
      <g className="scene-flicker">
        <path d="M-8-22Q-44-22-50 4Q-34-6-28-1Q-22-10-12-2ZM8-22Q44-22 50 4Q34-6 28-1Q22-10 12-2Z" fill={coat.dark} />
        <path d="M-6-20Q-30-18-34 0Q-22-8-16-2ZM6-20Q30-18 34 0Q22-8 16-2Z" fill={flame} />
      </g>
      <path d="M-8-8v7M8-8v7" stroke="var(--citrine-deep)" strokeWidth="5" strokeLinecap="round" />
      <path d="M-23-34Q-24-66 0-68T23-34Q20-8 0-7T-23-34Z" fill={coat.base} />
      <path d="M-22-52Q-40-44-38-16Q-26-18-18-30ZM22-52Q40-44 38-16Q26-18 18-30Z" fill={coat.dark} />
      <path d="M-13-32Q0-24 13-32Q11-14 0-13T-13-32Z" fill={flame} />
      <path className="scene-flicker" d="M-10-96Q-16-112-4-122Q-4-112 2-108Q2-122 14-124Q8-114 14-104Q16-98 10-94Z" fill={flame} />
      <circle cy="-82" r="20" fill={coat.soft} />
      <Face y={-84} gap={9} isListening={isListening} />
      <path d="M-6-78h12L0-68Z" fill="var(--citrine-deep)" />
    </>
  );
}

function Zombie({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path d="M-9-30V-6M9-30V-6" stroke="var(--sapphire-deep)" strokeWidth="14" strokeLinecap="round" />
      <path d="M-16-9l4 4 4-4 4 4 3-4M3-9l4 4 4-4 4 4 2-4" stroke="var(--ink-black)" strokeWidth="2" fill="none" opacity="0.4" />
      <path d="M-17-2h13M5-2h12" stroke={coat.dark} strokeWidth="7" strokeLinecap="round" />
      <path d="M-22-60Q0-70 22-60L20-24L12-29L5-22L-3-29L-11-22L-20-26Z" fill="var(--amethyst-dark)" />
      <path d="M-14-46l9 3-2 6-8-2Z" fill={coat.base} />
      {isListening && (
        <path d="M-21-56Q-31-44-26-32M21-56Q31-44 26-32" stroke={coat.base} strokeWidth="8" fill="none" strokeLinecap="round" />
      )}
      <rect x="-19" y="-107" width="38" height="42" rx="15" fill={coat.base} />
      <path d="M-20-92Q-22-112 0-111T20-92L13-99L7-93L0-100L-7-93L-13-99Z" fill="var(--ink-black)" />
      <Face y={-86} gap={8.5} isListening={isListening} />
      <path d="M9-104l8 9M11-97l6-4M8-101l5-4" stroke={coat.darker} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M-8-74h16M-4-76v4M1-76v4M6-76v4" stroke={ink} strokeWidth="2" strokeLinecap="round" />
    </>
  );
}

function Mummy({ coat, isListening }: CharacterProps) {
  const wraps = [
    "M-22-56L20-62", "M-23-44L22-50", "M-21-33L22-38", "M-19-22L20-27",
    "M-18-103L16-109", "M-21-95L20-99", "M-19-71L17-76",
  ];
  return (
    <>
      <path d="M-9-24V-6M9-24V-6" stroke={coat.base} strokeWidth="15" strokeLinecap="round" />
      <path d="M-16-14l14-3M2-14l14-3M-16-6l14-3M2-6l14-3" stroke={coat.dark} strokeWidth="1.8" opacity="0.6" />
      <path d="M-23-58Q0-70 23-58L20-20Q0-14-20-20Z" fill={coat.base} />
      {isListening && (
        <path d="M-21-56Q-32-44-25-31M21-56Q32-44 25-31" stroke={coat.soft} strokeWidth="9" fill="none" strokeLinecap="round" />
      )}
      <path className="scene-wag scene-slow" d="M20-32Q36-30 40-16Q46-8 54-12" stroke={coat.base} strokeWidth="6" fill="none" strokeLinecap="round" />
      <ellipse cy="-86" rx="22" ry="25" fill={coat.base} />
      <rect x="-20" y="-93" width="40" height="17" rx="8" fill="var(--amber-deep)" />
      {[-8.5, 8.5].map((x) =>
        isListening ? (
          <path key={x} d={`M${x - 5}-83q5-6 10 0`} stroke="var(--citrine-pale)" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        ) : (
          <circle key={x} cx={x} cy="-84.5" r="4.4" fill="var(--citrine-pale)" />
        ),
      )}
      <path d={wraps.join("")} stroke={coat.dark} strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
    </>
  );
}

function Dragon({ coat, isListening }: CharacterProps) {
  const horn = "var(--citrine-pale)";
  return (
    <>
      <g className="scene-tail">
        <path d="M14-20Q44-20 50-4Q58-6 66-14Q66 2 50 4Q26 4 10-2Z" fill={coat.base} />
        <path d="M60-12L74-20L68-4Z" fill={coat.dark} />
      </g>
      <path d="M-16-52Q-34-82-50-70Q-44-64-46-54Q-38-56-36-46Q-28-48-16-36ZM16-52Q34-82 50-70Q44-64 46-54Q38-56 36-46Q28-48 16-36Z" fill={coat.dark} />
      <path d="M-24-24Q-24-60 0-62T24-24Q22-3 0-3T-24-24Z" fill={coat.base} />
      <path d="M-14-24Q-14-50 0-51T14-24Q12-6 0-6T-14-24Z" fill={coat.lighter} />
      <path d="M-13-38h26M-14-28h28M-13-18h26" stroke={coat.light} strokeWidth="2" />
      <ellipse cx="-14" cy="-4" rx="11" ry="6" fill={coat.dark} />
      <ellipse cx="14" cy="-4" rx="11" ry="6" fill={coat.dark} />
      <path d="M-15-96L-22-115L-6-102ZM15-96L22-115L6-102Z" fill={horn} />
      <path d="M-5-103L0-114L5-103Z" fill={coat.dark} />
      <ellipse cy="-84" rx="25" ry="21" fill={coat.base} />
      <ellipse cy="-74" rx="17" ry="11" fill={coat.soft} />
      <circle cx="-5" cy="-78" r="1.8" fill={ink} />
      <circle cx="5" cy="-78" r="1.8" fill={ink} />
      <Face y={-88} gap={10} isListening={isListening} />
      <Smile y={-71} w={7} />
      <path d="M4-68l2 4 2-5Z" fill="white" />
    </>
  );
}

function Spider({ coat, isListening }: CharacterProps) {
  const leg = (side: number, i: number) => {
    const knee = 40 + i * 5;
    return `M${side * 16} ${-34 + i * 5}Q${side * knee} ${-66 + i * 15} ${side * (54 - i * 9)} -3`;
  };
  return (
    <>
      <path
        d={[-1, 1].flatMap((side) => [0, 1, 2, 3].map((i) => leg(side, i))).join("")}
        fill="none"
        stroke={coat.dark}
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <ellipse cy="-26" rx="25" ry="21" fill={coat.base} />
      <path d="M-8-24q8 8 16 0M-11-15q11 9 22 0" fill="none" stroke={coat.light} strokeWidth="3" strokeLinecap="round" />
      <ellipse cy="-59" rx="25" ry="21" fill={coat.soft} />
      <Face y={-59} gap={9} isListening={isListening} r={4.4} />
      {[-18, -6, 6, 18].map((x) => (
        <circle key={x} cx={x} cy={Math.abs(x) > 10 ? -68 : -72} r="2" fill={ink} />
      ))}
      <Smile y={-49} w={5} />
    </>
  );
}

function Kangaroo({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path className="scene-tail" d="M12-24Q40-22 62-4Q40 2 8-6Z" fill={coat.dark} />
      <path d="M-16-62Q-34-24-24-8Q0 2 24-8Q34-24 16-62Z" fill={coat.base} />
      <ellipse cx="-21" cy="-18" rx="12" ry="15" fill={coat.soft} />
      <ellipse cx="21" cy="-18" rx="12" ry="15" fill={coat.soft} />
      <path d="M-37-4Q-36-11-22-10L-10-4ZM37-4Q36-11 22-10L10-4Z" fill={coat.dark} stroke={coat.dark} strokeWidth="5" strokeLinejoin="round" />
      <path d="M-13-36Q0-44 13-36Q14-15 0-13T-13-36Z" fill={coat.lighter} />
      <path d="M-13-35Q0-27 13-35" fill="none" stroke={coat.dark} strokeWidth="2.4" strokeLinecap="round" />
      {isListening && (
        <path d="M-15-56Q-20-46-9-44M15-56Q20-46 9-44" fill="none" stroke={coat.dark} strokeWidth="6.5" strokeLinecap="round" />
      )}
      <ellipse cx="-13" cy="-105" rx="7.5" ry="18" transform="rotate(-12 -13 -105)" fill={coat.base} />
      <ellipse cx="13" cy="-105" rx="7.5" ry="18" transform="rotate(12 13 -105)" fill={coat.base} />
      <ellipse cx="-13" cy="-104" rx="3.6" ry="12" transform="rotate(-12 -13 -104)" fill="var(--pink)" />
      <ellipse cx="13" cy="-104" rx="3.6" ry="12" transform="rotate(12 13 -104)" fill="var(--pink)" />
      <ellipse cy="-80" rx="20" ry="19" fill={coat.base} />
      <ellipse cy="-70" rx="12" ry="9" fill={coat.lighter} />
      <ellipse cy="-74" rx="5" ry="3.6" fill={ink} />
      <Face y={-83} gap={9} isListening={isListening} />
      <Smile y={-68} w={4} />
    </>
  );
}

function Rabbit({ coat, isListening }: CharacterProps) {
  return (
    <>
      <circle className="scene-wag" cx="24" cy="-17" r="9" fill="white" />
      <path d="M-20-7Q-28-52 0-56T20-7Q0 1-20-7Z" fill={coat.base} />
      <ellipse cy="-26" rx="12" ry="16" fill={coat.lighter} />
      <ellipse cx="-13" cy="-4" rx="13" ry="6" fill={coat.soft} />
      <ellipse cx="13" cy="-4" rx="13" ry="6" fill={coat.soft} />
      {isListening && (
        <path d="M-17-44Q-14-32-5-34M17-44Q14-32 5-34" fill="none" stroke={coat.dark} strokeWidth="6" strokeLinecap="round" />
      )}
      <path d="M-16-80Q-24-122-12-124T-3-84Z" fill={coat.base} />
      <path d="M-13-86Q-18-114-12-116T-7-86Z" fill="var(--pink)" />
      <path d="M3-84Q2-112 12-120Q24-122 34-106Q25-107 20-101Q17-92 16-80Z" fill={coat.base} />
      <path d="M8-88Q8-106 15-113Q20-112 21-109Q14-102 12-88Z" fill="var(--pink)" />
      <ellipse cy="-71" rx="25" ry="20" fill={coat.base} />
      <path d="M-3.5-70h7l-3.5 4Z" fill="var(--ruby-bright)" />
      <Face y={-75} gap={11} isListening={isListening} />
      <Smile y={-65} w={4} />
      <path d="M-3.5-61h7v6h-7ZM0-61v6" fill="white" stroke={coat.darker} strokeWidth="1" />
    </>
  );
}

function Crab({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path
        d="M-24-18L-44-14L-50-1M-20-12L-34-7L-36 0M24-18L44-14L50-1M20-12L34-7L36 0"
        fill="none"
        stroke={coat.dark}
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path d="M28-32Q48-36 46-54" fill="none" stroke={coat.dark} strokeWidth="8" strokeLinecap="round" />
          <path d="M46-54Q28-66 36-84Q40-92 46-92Q41-80 49-74Q51-84 58-88Q68-68 46-54Z" fill={coat.base} />
        </g>
      ))}
      <path d="M-13-46V-62M13-46V-62" stroke={coat.dark} strokeWidth="5" strokeLinecap="round" />
      <ellipse cy="-28" rx="37" ry="23" fill={coat.base} />
      <path d="M-22-41Q0-50 22-41" fill="none" stroke={coat.lighter} strokeWidth="4" strokeLinecap="round" />
      <circle cx="-13" cy="-66" r="10" fill={coat.soft} />
      <circle cx="13" cy="-66" r="10" fill={coat.soft} />
      <Eyes y={-66} gap={13} isListening={isListening} />
      <ellipse cx="-20" cy="-27" rx="5" ry="3" fill="var(--blush)" opacity="0.7" />
      <ellipse cx="20" cy="-27" rx="5" ry="3" fill="var(--blush)" opacity="0.7" />
      <Smile y={-28} w={9} />
    </>
  );
}

function Whale({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path d="M0-92V-104M0-104Q-4-118-17-114M0-104Q4-118 17-114" fill="none" stroke="var(--sapphire-pale)" strokeWidth="5" strokeLinecap="round" />
      <path className="scene-tail" d="M26-20Q48-14 55-32Q42-42 44-55Q58-54 62-43Q68-53 81-49Q79-34 66-29Q60-2 26-4Z" fill={coat.dark} />
      <path d="M-44-40Q-46-91 0-91T44-40Q44-2 0-2T-44-40Z" fill={coat.base} />
      <path d="M-40-30Q0-16 40-30Q34-2 0-2T-40-30Z" fill={coat.lighter} />
      <path d="M-20-20V-8M-7-18V-4M7-18V-4M20-20V-8" stroke={coat.light} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M-42-36Q-60-30-56-12Q-42-14-36-26Z" fill={coat.dark} />
      <path d="M42-36Q58-30 53-12Q42-14 36-26Z" fill={coat.dark} />
      <Face y={-67} gap={22} isListening={isListening} r={4} />
      <Smile y={-55} w={10} />
    </>
  );
}

function Octopus({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path
        d="M-16-34Q-26-8-46-10Q-56-12-52-22M16-34Q26-8 46-10Q56-12 52-22"
        fill="none"
        stroke={coat.dark}
        strokeWidth="11"
        strokeLinecap="round"
      />
      <path
        d="M-12-32Q-16-6-32-4M12-32Q16-6 32-4M-5-30Q-5-8-11-4M5-30Q5-8 11-4"
        fill="none"
        stroke={coat.base}
        strokeWidth="11"
        strokeLinecap="round"
      />
      {[[-29, -5], [-19, -13], [29, -5], [19, -13]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.4" fill={coat.lighter} />
      ))}
      <path d="M-24-36Q-40-62-30-86Q-20-108 0-108T30-86Q40-62 24-36Q0-22-24-36Z" fill={coat.base} />
      <ellipse cx="-13" cy="-92" rx="7" ry="5" transform="rotate(-30 -13 -92)" fill={coat.lighter} />
      <Face y={-60} gap={12} isListening={isListening} r={4.2} />
      <Smile y={-49} w={6} />
    </>
  );
}

function Lion({ coat, isListening }: CharacterProps) {
  const mane = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (i / 10) * 2 * Math.PI);
  return (
    <>
      <path className="scene-wag scene-slow" d="M20-14Q44-14 44-40" fill="none" stroke={coat.dark} strokeWidth="6" strokeLinecap="round" />
      <circle className="scene-wag scene-slow" cx="44" cy="-44" r="7" fill={coat.darker} />
      <path d="M-20-6Q-28-54 0-58T20-6Q0 0-20-6Z" fill={coat.base} />
      <ellipse cy="-22" rx="11" ry="15" fill={coat.lighter} />
      <ellipse cx="-13" cy="-4" rx="11" ry="6" fill={coat.soft} />
      <ellipse cx="13" cy="-4" rx="11" ry="6" fill={coat.soft} />
      {mane.map((angle) => (
        <circle
          key={angle}
          cx={(Math.sin(angle) * 25).toFixed(1)}
          cy={(-78 - Math.cos(angle) * 23).toFixed(1)}
          r="12"
          fill={coat.darker}
        />
      ))}
      <circle cx="-18" cy="-97" r="7" fill={coat.base} />
      <circle cx="18" cy="-97" r="7" fill={coat.base} />
      <ellipse cy="-78" rx="23" ry="21" fill={coat.base} />
      <ellipse cy="-69" rx="12" ry="9" fill={coat.lighter} />
      <path d="M-5-75h10l-5 5Z" fill={ink} />
      <Face y={-82} gap={10} isListening={isListening} />
      <Smile y={-67} w={5} />
    </>
  );
}

function Snake({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path className="scene-tail" d="M28-10Q50-6 58-20" fill="none" stroke={coat.dark} strokeWidth="8" strokeLinecap="round" />
      <ellipse cy="-11" rx="40" ry="11" fill={coat.dark} />
      <ellipse cy="-24" rx="31" ry="10" fill={coat.base} />
      <path d="M-26-9l5 5M-10-5l4 5M8-5l4 5M22-8l5 4M-17-22l4 5M0-20l3 5M15-21l4 5" stroke={coat.lighter} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M8-28Q22-44 6-54Q-8-62 0-78" fill="none" stroke={coat.base} strokeWidth="19" strokeLinecap="round" />
      <path d="M12-32Q20-44 7-52Q-3-58-3-66" fill="none" stroke={coat.lighter} strokeWidth="6" strokeLinecap="round" />
      <path d="M0-78v13l-4 7M0-65l4 7" fill="none" stroke="var(--ruby-bright)" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cy="-87" rx="24" ry="18" fill={coat.base} />
      <path d="M-9-102l4 4M0-104v5M9-102l-4 4" stroke={coat.dark} strokeWidth="3.4" strokeLinecap="round" />
      <Face y={-89} gap={11} isListening={isListening} />
      <Smile y={-79} w={7} />
    </>
  );
}

function Bat({ coat, isListening }: CharacterProps) {
  const wing = "M14-54Q34-82 60-74Q54-62 58-46Q48-50 43-38Q34-46 28-32Q22-36 14-28Z";
  return (
    <>
      <path d={wing} fill={coat.dark} />
      <path d={wing} transform="scale(-1 1)" fill={coat.dark} />
      <path d="M-8-10V-3M8-10V-3" stroke={coat.darker} strokeWidth="6" strokeLinecap="round" />
      <path d="M-18-34Q-18-62 0-62T18-34Q16-7 0-7T-18-34Z" fill={coat.base} />
      <path d="M-11-32Q-9-48 0-48T11-32Q10-13 0-13T-11-32Z" fill={coat.lighter} />
      <path d="M-23-74L-28-112L-5-93ZM23-74L28-112L5-93Z" fill={coat.base} />
      <path d="M-20-82L-23-102L-10-91ZM20-82L23-102L10-91Z" fill="var(--pink)" />
      <ellipse cy="-76" rx="24" ry="20" fill={coat.base} />
      <ellipse cy="-72" rx="16" ry="13" fill={coat.soft} />
      <Face y={-79} gap={9} isListening={isListening} r={4} />
      <path d="M-3-72h6l-3 3Z" fill={ink} />
      <Smile y={-66} w={5} />
      <path d="M-4-64l1.8 4.6 1.8-4ZM4-64l-1.8 4.6-1.8-4Z" fill="white" />
    </>
  );
}

function Ant({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path
        d="M-9-46Q-32-46-34-26M9-46Q32-46 34-26M-9-38Q-24-32-28-3M9-38Q24-32 28-3M-7-14L-12-3M7-14L12-3"
        fill="none"
        stroke={coat.dark}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <ellipse cy="-20" rx="20" ry="16" fill={coat.base} />
      <path d="M-15-24Q0-15 15-24M-13-14Q0-5 13-14" fill="none" stroke={coat.light} strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cy="-43" rx="12" ry="11" fill={coat.soft} />
      <path className="scene-flicker" d="M-8-88Q-10-106-22-110M8-88Q10-106 22-110" fill="none" stroke={coat.dark} strokeWidth="4" strokeLinecap="round" />
      <circle cx="-22" cy="-110" r="4.5" fill={coat.dark} />
      <circle cx="22" cy="-110" r="4.5" fill={coat.dark} />
      <ellipse cy="-73" rx="24" ry="20" fill={coat.base} />
      <ellipse cy="-68" rx="17" ry="13" fill={coat.lighter} />
      <Face y={-73} gap={9} isListening={isListening} r={4} />
      <Smile y={-63} w={5} />
    </>
  );
}

function Unicorn({ coat, isListening }: CharacterProps) {
  const mane = "var(--amethyst-bright)";
  return (
    <>
      <path className="scene-wag scene-slow" d="M20-20Q44-22 42-50Q54-34 46-8" fill={mane} />
      <path d="M-14-24V-4M14-24V-4" stroke={coat.dark} strokeWidth="11" strokeLinecap="round" />
      <path d="M-14-4v0M14-4v0" stroke={coat.darker} strokeWidth="12" strokeLinecap="round" />
      <ellipse cy="-36" rx="25" ry="20" fill={coat.base} />
      <path d="M0-126L-7-98H7Z" fill="var(--citrine-mid)" />
      <path d="M-5-106L5-110M-6-101L6-105" stroke="var(--citrine-deep)" strokeWidth="1.8" />
      <path d="M-22-86L-25-106L-9-96ZM22-86L25-106L9-96Z" fill={coat.soft} />
      <ellipse cy="-76" rx="23" ry="24" fill={coat.base} />
      <path d="M-4-100Q-30-98-30-70Q-34-52-26-44Q-18-56-20-72Q-16-88 2-92Q12-94 8-100Z" fill={mane} />
      <ellipse cy="-62" rx="15" ry="11" fill={coat.lighter} />
      <path d="M-5-65v1M5-65v1" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
      <Face y={-80} gap={11} isListening={isListening} />
      <Smile y={-59} w={4} />
    </>
  );
}

function Robot({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path d="M-12-18V-5M12-18V-5" stroke={coat.darker} strokeWidth="8" />
      <path d="M-22-6H-4V0H-22ZM4-6H22V0H4Z" fill={coat.dark} />
      <path d="M-24-50Q-38-46-36-28M24-50Q38-46 36-28" fill="none" stroke={coat.darker} strokeWidth="6" strokeLinecap="round" />
      <rect x="-24" y="-60" width="48" height="44" rx="8" fill={coat.base} />
      <rect x="-14" y="-50" width="28" height="20" rx="4" fill={coat.lighter} />
      <circle className="scene-glow" cx="-6" cy="-40" r="3.6" fill="var(--ruby-bright)" />
      <circle cx="6" cy="-40" r="3.6" fill="var(--citrine-mid)" />
      <path d="M0-104V-116" stroke={coat.darker} strokeWidth="4" />
      <circle className="scene-glow" cy="-119" r="5.5" fill="var(--citrine-mid)" />
      <path d="M-32-88h6v14h-6ZM26-88h6v14h-6Z" fill={coat.dark} />
      <rect x="-27" y="-104" width="54" height="42" rx="11" fill={coat.soft} />
      <rect x="-21" y="-97" width="42" height="28" rx="8" fill="var(--sapphire-pale)" />
      <Face y={-85} gap={10} isListening={isListening} />
      <Smile y={-76} w={5} />
    </>
  );
}

function Singer({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path d="M-9-34V-6M9-34V-6" stroke="var(--ink-black)" strokeWidth="13" strokeLinecap="round" />
      <path d="M-17-1h13M4-1h13" stroke={coat.darker} strokeWidth="7" strokeLinecap="round" />
      <path d="M-20-61Q0-70 20-61L24-22Q0-15-24-22Z" fill={coat.base} />
      <path d="M-12-54l2.5 5 5 1-4 4 1 5-4.5-3-4.5 3 1-5-4-4 5-1Z" fill={coat.lighter} />
      <path d="M-24-88Q-26-113 0-113T24-88L20-66H-20Z" fill="var(--amber-deep)" />
      <circle cy="-87" r="20" fill={singerSkin} />
      <path d="M-20-88Q-18-108 4-106T20-88Q8-90 0-99Q-8-90-20-88Z" fill="var(--amber-deep)" />
      <Face y={-87} gap={8} isListening={isListening} />
      <ellipse cy="-75" rx="4" ry="4.6" fill={ink} />
      <path d="M18-54Q34-46 20-62" fill="none" stroke={coat.soft} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21-60L12-70" stroke="var(--slate-dark)" strokeWidth="5" strokeLinecap="round" />
      <circle cx="10" cy="-72" r="5.5" fill="var(--slate-mid)" />
      <circle cx="20" cy="-60" r="4.5" fill={singerSkin} />
    </>
  );
}

const bandmates = [
  { x: -27, y: -10, skin: womanSkin, hair: "var(--ink-black)" },
  { x: 27, y: -10, skin: manSkin, hair: "var(--wood-dark)" },
  { x: 0, y: 0, skin: mermaidSkin, hair: "var(--amber-deep)" },
];

/** Three people who dress alike, with a drum in front so they're a band and not a crowd. */
function Band({ coat, isListening }: CharacterProps) {
  return (
    <>
      {bandmates.map(({ x, y, skin, hair }) => (
        <g key={x} transform={`translate(${x} ${y}) scale(0.82)`}>
          <path d="M-8-30V-4M8-30V-4" stroke="var(--slate-dark)" strokeWidth="12" strokeLinecap="round" />
          <path d="M-20-60Q0-70 20-60L21-24Q0-18-21-24Z" fill={coat.base} stroke={coat.dark} strokeWidth="1.5" />
          <circle cy="-86" r="20" fill={skin} />
          <path d="M-21-86Q-22-109 0-109T21-86Q12-98 0-98T-21-86Z" fill={hair} />
          <Face y={-86} gap={8} isListening={isListening} />
          <Smile y={-76} />
        </g>
      ))}
      <path d="M-20-34V-6Q0 4 20-6V-34Z" fill={coat.lighter} stroke={coat.darker} strokeWidth="2" />
      <path d="M-20-30L-7-3L6-30L20-6" fill="none" stroke={coat.darker} strokeWidth="1.8" />
      <ellipse cy="-34" rx="20" ry="6" fill="var(--amber-pale)" stroke={coat.darker} strokeWidth="2" />
    </>
  );
}

/** Everyone who has a drawing, by their word. */
export const cast: Record<string, Character> = {
  mujer: { Body: Woman, natural: "var(--amethyst-mid)", hands: womanSkin },
  hombre: { Body: Man, natural: "var(--citrine-deep)", hands: manSkin },
  persona: { Body: Person, natural: "var(--slate-bright)", hands: personSkin },
  oveja: { Body: Sheep, natural: "var(--amethyst-pale)" },
  sirena: { Body: Mermaid, natural: "var(--amethyst-bright)", hands: mermaidSkin },
  perro: { Body: Dog, natural: "var(--wood)" },
  rana: { Body: Frog, natural: "var(--emerald-dark)" },
  // Plain "el dragón" shouldn't look like "el dragón rojo", so these avoid the taught colours.
  gato: { Body: Cat, natural: "var(--fur)" },
  nutria: { Body: Otter, natural: "var(--wood-dark)" },
  fénix: { Body: Phoenix, natural: "var(--amber-bright)" },
  zombi: { Body: Zombie, natural: "var(--slate-bright)" },
  momia: { Body: Mummy, natural: "var(--amber-pale)" },
  dragón: { Body: Dragon, natural: "var(--amethyst-mid)" },
  araña: { Body: Spider, natural: "var(--amethyst-dark)" },
  canguro: { Body: Kangaroo, natural: "var(--fur)" },
  conejo: { Body: Rabbit, natural: "var(--ruby-pale)" },
  cangrejo: { Body: Crab, natural: "var(--amber-bright)" },
  ballena: { Body: Whale, natural: "var(--amethyst-bright)" },
  pulpo: { Body: Octopus, natural: "var(--amethyst-bright)" },
  león: { Body: Lion, natural: "var(--citrine-deep)" },
  serpiente: { Body: Snake, natural: "var(--ruby-bright)", handCount: 1 },
  murciélago: { Body: Bat, natural: "var(--amethyst-mid)" },
  hormiga: { Body: Ant, natural: "var(--wood-dark)" },
  unicornio: { Body: Unicorn, natural: "var(--amethyst-pale)" },
  robot: { Body: Robot, natural: "var(--slate-bright)" },
  cantante: { Body: Singer, natural: "var(--amethyst-mid)", hands: singerSkin },
  banda: { Body: Band, natural: "var(--amethyst-mid)", hands: manSkin },
};
