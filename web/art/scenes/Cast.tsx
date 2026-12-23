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

/** Everyone who has a drawing, by their word. */
export const cast: Record<string, Character> = {
  mujer: { Body: Woman, natural: "#2FA39A", hands: womanSkin },
  hombre: { Body: Man, natural: "#C9693F", hands: manSkin },
  oveja: { Body: Sheep, natural: "#EFE8DE" },
  sirena: { Body: Mermaid, natural: "#35A79C", hands: mermaidSkin },
  perro: { Body: Dog, natural: "#C58B55" },
  rana: { Body: Frog, natural: "#6DB35C" },
};
