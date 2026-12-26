import type { ComponentType, ReactNode } from "react";
import type { ScenePart, ScenePicture } from "../../engine/expedition";
import type { Coat } from "../colour";
import { backdrops, FullMoon, Sun } from "./Backdrops";
import { cast } from "./Cast";
import { Footprints, Magnifier, RaisedMagnifier, RisingHearts } from "./Marks";
import { objects } from "./Objects";
import { paint } from "./paint";
import { instruments, RisingNotes, sounds } from "./Sound";

// One template per verb. A template only says where things go and how they move, so any
// character, in any colour, in front of any backdrop, fits every one of them.

interface Template {
  /** What the verb can act on: the words that have a drawing for it. A place is the backdrop. */
  things: Record<string, unknown>;
  maxCharacters: number;
  /** Set for verbs that see from afar: they happen in the street unless the sentence names a place. */
  isFromAfar?: boolean;
  /** Set for verbs that take someone to a place. For the rest, what's in the sky stays up there. */
  goesThere?: boolean;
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
  const song = sounds[what.id];
  // A song has no keys to press: it's in the air, and the notes rise from whoever plays it.
  if (song) {
    return (
      <>
        <Actor part={player} x={214} isListening={false} />
        <g transform="translate(300 -70)">
          <RisingNotes />
        </g>
        <g transform="translate(236 -148)">
          <song.Art coat={paint(what.colour, song.natural)} />
        </g>
      </>
    );
  }
  return (
    <>
      <Actor part={player} x={190} isListening={false} />
      <Instrument part={what} x={282}>
        <Hands part={player} />
      </Instrument>
    </>
  );
}

/**
 * For verbs that only need someone near something. `Mark` shows the verb. It's drawn around each
 * character's feet, and is all that tells adoring from observing.
 */
const near = (Mark: ComponentType): Template["Staging"] =>
  function Near({ who, what }) {
    const sound = sounds[what.id];
    const spots = who.length > 1 ? [138, 214] : [168];
    return (
      <>
        {who.map((part, i) => (
          <g key={part.id}>
            <Actor part={part} x={spots[i]!} isListening={false} />
            <g transform={`translate(${spots[i]} 0)`}>
              <Mark />
            </g>
          </g>
        ))}
        {sound && (
          <g transform="translate(284 -120) scale(0.6)">
            <sound.Art coat={paint(what.colour, sound.natural)} />
          </g>
        )}
        {objects[what.id] && <Standing part={what} x={294} />}
        {instruments[what.id] && <Instrument part={what} x={304} isSilent />}
        {cast[what.id] && <Actor part={what} x={292} isListening={false} />}
      </>
    );
  };

/** A little nearer than the characters, so what belongs on the road is by it. */
function Standing({ part, x }: { part: ScenePart; x: number }) {
  const { Art, natural } = objects[part.id]!;
  return (
    <g transform={`translate(${x} 16)`}>
      <Shadow width={58} />
      <Art coat={paint(part.colour, natural)} />
    </g>
  );
}

/** Something up in the sky, such as the moon. `SceneArt` draws it behind the characters. */
export function InTheSky({ part }: { part: ScenePart }) {
  const { Art, natural } = sky[part.id]!;
  return (
    <g transform="translate(290 47)">
      <Art coat={paint(part.colour, natural)} />
    </g>
  );
}

const ObserveNearby = near(Magnifier);
const ObserveAbove = near(RaisedMagnifier);

/** The magnifier is held up to what's in the sky. */
function Observe({ who, what }: { who: readonly ScenePart[]; what: ScenePart }) {
  const Staging = what.id in sky ? ObserveAbove : ObserveNearby;
  return <Staging who={who} what={what} />;
}

function Instrument({ part, x, isSilent, children }: { part: ScenePart; x: number; isSilent?: boolean; children?: ReactNode }) {
  const { Art, natural } = instruments[part.id]!;
  return (
    <g transform={`translate(${x} 0)`}>
      <Shadow width={46} />
      <Art coat={paint(part.colour, natural)} />
      {!isSilent && (
        <g transform="translate(6 -112)">
          <RisingNotes />
        </g>
      )}
      {children}
    </g>
  );
}

/** Places that can be seen from the ground. */
export const sky: Record<string, { Art: ComponentType<{ coat: Coat }>; natural: string }> = {
  luna: { Art: FullMoon, natural: backdrops.luna!.natural },
  sol: { Art: Sun, natural: "var(--citrine-bright)" },
};

const anything = { ...sounds, ...instruments, ...objects, ...cast, ...sky, ...backdrops };

/** Every verb that has a template. */
export const templates: Record<string, Template> = {
  escuchar: { things: { ...sounds, ...instruments, ...cast }, maxCharacters: 2, Staging: Listen },
  tocar: { things: { ...instruments, canción: sounds.canción }, maxCharacters: 1, Staging: Play },
  adorar: { things: anything, maxCharacters: 2, Staging: near(RisingHearts) },
  observar: { things: anything, maxCharacters: 2, isFromAfar: true, Staging: Observe },
  ver: { things: anything, maxCharacters: 2, isFromAfar: true, Staging: Observe },
  visitar: { things: { ...cast, ...backdrops }, maxCharacters: 2, goesThere: true, Staging: near(Footprints) },
};

/** Whether what the verb acts on is up in the sky, rather than where the scene is set. */
export const isOverhead = ({ verb, what }: ScenePicture) =>
  what.id in sky && !templates[verb]?.goesThere;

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
  <ellipse rx={width} ry="6" fill="var(--ink-black)" opacity="0.28" />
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
