import type { ReactNode } from "react";
import type { ScenePart, ScenePicture } from "../../engine/expedition";
import { cast } from "./Cast";
import { paint } from "./paint";
import { instruments, RisingNotes, sounds } from "./Sound";

// One template per verb. A template only says where things go and how they move, so any
// character, in any colour, in front of any backdrop, fits every one of them.

interface Template {
  /** What the verb can act on: the words that have a drawing for it. */
  things: Record<string, unknown>;
  maxCharacters: number;
  /** Draws everything but the backdrop. The ground is at y = 0, and x runs from 0 to 360. */
  Staging: (props: { who: readonly ScenePart[]; what: ScenePart }) => ReactNode;
}

function Listen({ who, what }: { who: readonly ScenePart[]; what: ScenePart }) {
  const sound = sounds[what.id];
  if (cast[what.id]) return <ListenToSomeone who={who} what={what} />;
  if (!sound) return <ListenToInstrument who={who} what={what} />;
  const spots = who.length > 1 ? [190, 288] : [238];
  return (
    <>
      <g transform="translate(236 -143)">
        <sound.Art coat={paint(what.colour, sound.natural)} />
      </g>
      {who.map((part, i) => (
        <Actor key={part.id} part={part} x={spots[i]!} isListening />
      ))}
    </>
  );
}

/** Whoever is heard sings on the right, eyes open. The listeners' are closed. */
function ListenToSomeone({ who, what }: { who: readonly ScenePart[]; what: ScenePart }) {
  const spots = who.length > 1 ? [124, 204] : [160];
  return (
    <>
      {who.map((part, i) => (
        <Actor key={part.id} part={part} x={spots[i]!} isListening />
      ))}
      <Actor part={what} x={286} isListening={false} />
      <g transform="translate(292 -118)">
        <RisingNotes />
      </g>
    </>
  );
}

/** The instrument plays by itself, a little way off, so it doesn't look like the listener's doing. */
function ListenToInstrument({ who, what }: { who: readonly ScenePart[]; what: ScenePart }) {
  const spots = who.length > 1 ? [138, 206] : [168];
  return (
    <>
      {who.map((part, i) => (
        <Actor key={part.id} part={part} x={spots[i]!} isListening />
      ))}
      <Instrument part={what} x={304} />
    </>
  );
}

function Play({ who, what }: { who: readonly ScenePart[]; what: ScenePart }) {
  const player = who[0]!;
  return (
    <>
      <Actor part={player} x={190} isListening={false} />
      <Instrument part={what} x={282}>
        <Hands part={player} />
      </Instrument>
    </>
  );
}

function Instrument({ part, x, children }: { part: ScenePart; x: number; children?: ReactNode }) {
  const { Art, natural } = instruments[part.id]!;
  return (
    <g transform={`translate(${x} 0)`}>
      <Shadow width={46} />
      <Art coat={paint(part.colour, natural)} />
      <g transform="translate(6 -112)">
        <RisingNotes />
      </g>
      {children}
    </g>
  );
}

/** Every verb that has a template. */
export const templates: Record<string, Template> = {
  escuchar: { things: { ...sounds, ...instruments, ...cast }, maxCharacters: 2, Staging: Listen },
  tocar: { things: instruments, maxCharacters: 1, Staging: Play },
};

/** Whether the verb's template has room and drawings for these characters and this thing. */
export function fitsTemplate({ who, verb, what }: ScenePicture): boolean {
  const template = templates[verb];
  return (
    template !== undefined &&
    who.length > 0 &&
    who.length <= template.maxCharacters &&
    who.every(({ id }) => id in cast) &&
    what.id in template.things
  );
}

const Shadow = ({ width = 32 }: { width?: number }) => (
  <ellipse rx={width} ry="6" fill="#1F0739" opacity="0.28" />
);

function Actor({ part, x, isListening }: { part: ScenePart; x: number; isListening: boolean }) {
  const { Body, natural } = cast[part.id]!;
  return (
    <g transform={`translate(${x} 0)`}>
      <Shadow />
      {/* Starting partway by place keeps two characters from swaying as one. */}
      <g className="scene-sway" style={{ animationDelay: `${-x / 120}s` }}>
        <Body coat={paint(part.colour, natural)} isListening={isListening} />
      </g>
    </g>
  );
}

/** The arms, or tail, from the player on the left to the instrument's keys, taking turns. */
function Hands({ part }: { part: ScenePart }) {
  const { hands, natural, handCount = 2 } = cast[part.id]!;
  const colour = hands ?? paint(part.colour, natural).soft;
  return (
    <>
      {[0, 1].slice(0, handCount).map((hand) => (
        <g key={hand} className="scene-press" style={{ animationDelay: `${-0.24 * hand}s` }}>
          <path
            d={`M-78-50Q-62-${40 + hand * 6} ${-42 + hand * 14}-54`}
            fill="none"
            stroke={colour}
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx={-42 + hand * 14} cy="-54" r="5" fill={colour} />
        </g>
      ))}
    </>
  );
}
