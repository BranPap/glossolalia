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
          <ellipse cx={Math.sign(side) * 4} cy="8" rx="4.2" ry="2.4" fill="#F28F8F" opacity="0.55" />
        </g>
      ))}
    </>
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

const womanSkin = "#A8694A";
const manSkin = "#E0A987";
const mermaidSkin = "#8C5A3C";

function Woman({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path d="M-8-14V-3M8-14V-3" stroke={womanSkin} strokeWidth="7" strokeLinecap="round" />
      <path d="M-14-1h11M3-1h11" stroke="#7A2F4B" strokeWidth="6" strokeLinecap="round" />
      <path d="M-21-92Q-34-60-25-46H25Q34-60 21-92Z" fill="#3A2030" />
      <path d="M-13-62Q0-68 13-62L18-40 28-13Q0-5-28-13L-18-40Z" fill={coat.base} />
      <path d="M-18-40Q0-34 18-40L20-35Q0-29-20-35Z" fill={coat.dark} />
      <rect x="-5" y="-70" width="10" height="10" rx="4" fill={womanSkin} />
      <circle cy="-85" r="21" fill={womanSkin} />
      <path d="M-22-83Q-24-110 0-110T22-83Q14-86 8-99Q-4-88-22-83Z" fill="#3A2030" />
      <circle cx="16" cy="-105" r="5" fill="#F7C76E" />
      <Face y={-84} gap={8} isListening={isListening} />
      <Smile y={-74} />
    </>
  );
}

function Man({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path d="M-9-34V-6M9-34V-6" stroke="#4A4560" strokeWidth="14" strokeLinecap="round" />
      <path d="M-17-1h13M4-1h13" stroke="#5B3A2A" strokeWidth="7" strokeLinecap="round" />
      <path d="M-22-60Q0-72 22-60L20-26Q0-20-20-26Z" fill={coat.base} />
      <path d="M0-62V-24" stroke={coat.dark} strokeWidth="2" />
      <circle cy="-88" r="21" fill={manSkin} />
      <path d="M-21-86Q-20-64 0-64T21-86Q12-78 0-78T-21-86Z" fill="#7B4A2E" />
      <path d="M-22-88Q-24-112 0-112T22-88Q18-100 0-101T-22-88Z" fill="#7B4A2E" />
      <Face y={-89} gap={8} isListening={isListening} />
      <path d="M-5-75q5 5 10 0Z" fill="#F6E3D2" />
    </>
  );
}

const wool = [
  [-26, -50, 15], [-30, -34, 15], [-20, -20, 15], [0, -16, 16], [20, -20, 15],
  [30, -34, 15], [26, -50, 15], [10, -58, 16], [-10, -58, 16],
] as const;

function Sheep({ coat, isListening }: CharacterProps) {
  const face = "#E6CDB4";
  return (
    <>
      <path d="M-14-12V-3M14-12V-3" stroke="#6B5A66" strokeWidth="9" strokeLinecap="round" />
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
  const hair = "#E8705A";
  return (
    <>
      <ellipse cx="-2" cy="-7" rx="38" ry="12" fill="#7E7689" />
      <ellipse cx="-6" cy="-12" rx="28" ry="8" fill="#958DA0" />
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
      <path d="M12-108l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1Z" fill="#F7C76E" />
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
      <path d="M-20-86L-19-99L-10-92ZM20-86L19-99L10-92Z" fill="#E8A3A0" />
      <ellipse cy="-76" rx="26" ry="21" fill={coat.base} />
      <path d="M-6-96l2 9M0-97v10M6-96l-2 9" stroke={coat.dark} strokeWidth="3" strokeLinecap="round" />
      <ellipse cy="-68" rx="11" ry="8" fill={coat.lighter} />
      <path d="M-3.5-73h7l-3.5 4Z" fill="#D9707A" />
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
  const flame = "#FFD36B";
  return (
    <>
      <g className="scene-flicker">
        <path d="M-8-22Q-44-22-50 4Q-34-6-28-1Q-22-10-12-2ZM8-22Q44-22 50 4Q34-6 28-1Q22-10 12-2Z" fill={coat.dark} />
        <path d="M-6-20Q-30-18-34 0Q-22-8-16-2ZM6-20Q30-18 34 0Q22-8 16-2Z" fill={flame} />
      </g>
      <path d="M-8-8v7M8-8v7" stroke="#C98A2B" strokeWidth="5" strokeLinecap="round" />
      <path d="M-23-34Q-24-66 0-68T23-34Q20-8 0-7T-23-34Z" fill={coat.base} />
      <path d="M-22-52Q-40-44-38-16Q-26-18-18-30ZM22-52Q40-44 38-16Q26-18 18-30Z" fill={coat.dark} />
      <path d="M-13-32Q0-24 13-32Q11-14 0-13T-13-32Z" fill={flame} />
      <path className="scene-flicker" d="M-10-96Q-16-112-4-122Q-4-112 2-108Q2-122 14-124Q8-114 14-104Q16-98 10-94Z" fill={flame} />
      <circle cy="-82" r="20" fill={coat.soft} />
      <Face y={-84} gap={9} isListening={isListening} />
      <path d="M-6-78h12L0-68Z" fill="#C98A2B" />
    </>
  );
}

function Zombie({ coat, isListening }: CharacterProps) {
  return (
    <>
      <path d="M-9-30V-6M9-30V-6" stroke="#4B4A6B" strokeWidth="14" strokeLinecap="round" />
      <path d="M-16-9l4 4 4-4 4 4 3-4M3-9l4 4 4-4 4 4 2-4" stroke="#1F0739" strokeWidth="2" fill="none" opacity="0.4" />
      <path d="M-17-2h13M5-2h12" stroke={coat.dark} strokeWidth="7" strokeLinecap="round" />
      <path d="M-22-60Q0-70 22-60L20-24L12-29L5-22L-3-29L-11-22L-20-26Z" fill="#8C6A9E" />
      <path d="M-14-46l9 3-2 6-8-2Z" fill={coat.base} />
      {isListening && (
        <path d="M-21-56Q-31-44-26-32M21-56Q31-44 26-32" stroke={coat.base} strokeWidth="8" fill="none" strokeLinecap="round" />
      )}
      <rect x="-19" y="-107" width="38" height="42" rx="15" fill={coat.base} />
      <path d="M-20-92Q-22-112 0-111T20-92L13-99L7-93L0-100L-7-93L-13-99Z" fill="#35283F" />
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
      <rect x="-20" y="-93" width="40" height="17" rx="8" fill="#5B4636" />
      {[-8.5, 8.5].map((x) =>
        isListening ? (
          <path key={x} d={`M${x - 5}-83q5-6 10 0`} stroke="#FFE9B8" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        ) : (
          <circle key={x} cx={x} cy="-84.5" r="4.4" fill="#FFE9B8" />
        ),
      )}
      <path d={wraps.join("")} stroke={coat.dark} strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
    </>
  );
}

function Dragon({ coat, isListening }: CharacterProps) {
  const horn = "#FFE9B8";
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

/** Everyone who has a drawing, by their word. */
export const cast: Record<string, Character> = {
  mujer: { Body: Woman, natural: "#2FA39A", hands: womanSkin },
  hombre: { Body: Man, natural: "#C9693F", hands: manSkin },
  oveja: { Body: Sheep, natural: "#EFE8DE" },
  sirena: { Body: Mermaid, natural: "#35A79C", hands: mermaidSkin },
  perro: { Body: Dog, natural: "#C58B55" },
  rana: { Body: Frog, natural: "#6DB35C" },
  // Plain "el dragón" shouldn't look like "el dragón rojo", so these avoid the taught colours.
  gato: { Body: Cat, natural: "#E3A66F" },
  nutria: { Body: Otter, natural: "#8F6247" },
  fénix: { Body: Phoenix, natural: "#F07F3C" },
  zombi: { Body: Zombie, natural: "#B9B7C9" },
  momia: { Body: Mummy, natural: "#E9DAC0" },
  dragón: { Body: Dragon, natural: "#8F62C4" },
};
