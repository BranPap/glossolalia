import { type ComponentType, useEffect, useId, useRef } from "react";
import type { Mood, Species } from "../engine/mood";
import type { Look } from "../engine/play";
import { Aura, Hat } from "./DressUp";
import { prefersReducedMotion } from "./motion";
import { type Coat, coatFrom, ink } from "./colour";
import "./Creature.css";
import { HyraxBack } from "./HyraxBack";
import { HyraxBody } from "./HyraxBody";
import { KangarooBack, KangarooBody } from "./KangarooBody";
import { OctopusBack, OctopusBody } from "./OctopusBody";
import { SnackShape } from "./Snack";

export type Face = Mood | "eating";

type Point = readonly [x: number, y: number];

interface Drawing {
  Body: ComponentType<{ coat: Coat }>;
  /** The body from behind. */
  Back: ComponentType<{ coat: Coat }>;
  coat: Coat;
  eyes: readonly [Point, Point];
  blushes: readonly [Point, Point];
  mouth: Point;
  /** Two little teeth in the happy mouth, in place of a tongue. */
  hasIncisors: boolean;
  /** What a drooping eyelid is coloured to match. */
  lid: string;
  /** Where the sleepy z's rise from. */
  z: Point;
  /** Where hats sit, and how wide the head is there. */
  headTop: Point;
  headWidth: number;
  /** What auras circle. */
  center: Point;
}

// Creatures are drawn on the iOS app's 200 × 172 canvas, with their feet at
// y = 160; see CreatureBodies and FaceLayer there. Every tone comes from one
// colour, so a new coat needs only a new base.
const hyraxCoat = coatFrom("var(--fur)");
const octopusCoat = coatFrom("var(--amethyst-bright)");
const kangarooCoat = coatFrom("var(--amber-dark)");
const drawings: Record<Species, Drawing> = {
  hyrax: {
    Body: HyraxBody,
    Back: HyraxBack,
    coat: hyraxCoat,
    eyes: [[82, 77], [118, 77]],
    blushes: [[69, 93], [131, 93]],
    mouth: [100, 100],
    hasIncisors: true,
    lid: hyraxCoat.soft,
    z: [140, 44],
    headTop: [100, 46],
    headWidth: 78,
    center: [100, 100],
  },
  octopus: {
    Body: OctopusBody,
    Back: OctopusBack,
    coat: octopusCoat,
    eyes: [[84, 82], [116, 82]],
    blushes: [[70, 94], [130, 94]],
    mouth: [100, 98],
    hasIncisors: false,
    lid: octopusCoat.base,
    z: [146, 30],
    headTop: [100, 26],
    headWidth: 86,
    center: [100, 96],
  },
  kangaroo: {
    Body: KangarooBody,
    Back: KangarooBack,
    coat: kangarooCoat,
    eyes: [[87, 74], [113, 74]],
    blushes: [[75, 86], [125, 86]],
    mouth: [100, 93],
    hasIncisors: false,
    lid: kangarooCoat.soft,
    z: [134, 44],
    headTop: [100, 50],
    headWidth: 54,
    center: [100, 112],
  },
};

interface CreatureProps {
  species: Species;
  face: Face;
  look?: Look;
  /** Leave out where the creature only decorates text that names it. */
  label?: string;
  halo?: boolean;
  /** Hops each time this number goes up. */
  bites?: number;
}

export function Creature({
  species,
  face,
  look = {},
  label,
  halo = false,
  bites = 0,
}: CreatureProps) {
  const drawing = drawings[species];
  const [zX, zY] = drawing.z;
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
    <svg
      className={`creature creature-${face}`}
      viewBox="0 0 200 172"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {halo && (
        <>
          <radialGradient id={glow}>
            <stop offset="0.23" stopColor="var(--ember)" stopOpacity="0.5" />
            <stop offset="0.96" stopColor="var(--ember)" stopOpacity="0" />
          </radialGradient>
          <circle cx="100" cy="100" r="130" fill={`url(#${glow})`} />
        </>
      )}
      {look.aura && <Aura id={look.aura} center={drawing.center} layer="back" />}
      <g ref={hopper} className="creature-hopper">
        <g className="creature-breath">
          <drawing.Body coat={drawing.coat} />
          <Expression face={face} drawing={drawing} />
          {look.hat && <Hat id={look.hat} top={drawing.headTop} width={drawing.headWidth} />}
          {face === "eating" && (
            <g transform={`translate(${drawing.mouth[0] + 2} ${drawing.mouth[1] - 6}) scale(18)`}>
              <SnackShape species={species} />
            </g>
          )}
        </g>
      </g>
      {look.aura && <Aura id={look.aura} center={drawing.center} layer="front" />}
      {face === "sleeping" && (
        <g>
          <text className="creature-z" x={zX} y={zY} fontSize="14">
            z
          </text>
          <text className="creature-z" x={zX + 6} y={zY} fontSize="18">
            z
          </text>
        </g>
      )}
    </svg>
  );
}

/** A creature with its back to the viewer. Goes inside an SVG, on the same 200 × 172 canvas. */
export function CreatureBack({ species, look = {} }: { species: Species; look?: Look }) {
  const { Back, coat, headTop, headWidth, center } = drawings[species];
  return (
    <>
      {look.aura && <Aura id={look.aura} center={center} layer="back" />}
      <g className="creature-breath">
        <Back coat={coat} />
        {look.hat && <Hat id={look.hat} top={headTop} width={headWidth} fromBehind />}
      </g>
      {look.aura && <Aura id={look.aura} center={center} layer="front" />}
    </>
  );
}

function Expression({ face, drawing }: { face: Face; drawing: Drawing }) {
  const blushes = face === "happy" || face === "content" || face === "eating";
  return (
    <>
      {blushes &&
        drawing.blushes.map(([x, y]) => (
          <ellipse key={x} cx={x} cy={y} rx="8" ry="4.6" fill="var(--blush)" opacity="0.55" />
        ))}
      {drawing.eyes.map(([x, y]) => (
        <Eye key={x} x={x} y={y} face={face} lid={drawing.lid} />
      ))}
      <Brows face={face} eyes={drawing.eyes} />
      <g transform={`translate(${drawing.mouth.join(" ")})`}>
        <Mouth face={face} hasIncisors={drawing.hasIncisors} />
      </g>
    </>
  );
}

function Eye({ x, y, face, lid }: { x: number; y: number; face: Face; lid: string }) {
  switch (face) {
    case "content":
    case "hungry": {
      const r = face === "hungry" ? 7.6 : 6;
      return (
        <>
          <circle cx={x} cy={y} r={r} fill={ink} />
          <circle cx={x + r * 0.35} cy={y - r * 0.38} r={r * 0.34} fill="white" />
          <circle cx={x - r * 0.3} cy={y + r * 0.35} r={r * 0.14} fill="white" opacity="0.7" />
        </>
      );
    }
    case "starving": {
      // Droopy: a heavy lid over the top of the eye.
      const r = 5.6;
      return (
        <>
          <circle cx={x} cy={y} r={r} fill={ink} />
          <circle cx={x + r * 0.3} cy={y + r * 0.1} r={r * 0.28} fill="white" opacity="0.8" />
          <ellipse cx={x} cy={y - r * 0.75} rx={r * 1.35} ry={r * 0.9} fill={lid} />
          <Line
            d={`M${x - r * 1.2} ${y - r * 0.05}Q${x} ${y + r * 0.35} ${x + r * 1.2} ${y - r * 0.05}`}
            width={r * 0.35}
          />
        </>
      );
    }
    case "happy":
    case "eating":
      return <Line d={`M${x - 7} ${y + 2}q7-9 14 0`} width={3.6} />;
    case "sleeping":
      return <Line d={`M${x - 7} ${y - 1}q7 6 14 0`} width={3.6} />;
  }
}

function Brows({ face, eyes: [left, right] }: { face: Face; eyes: Drawing["eyes"] }) {
  if (face !== "hungry" && face !== "starving") return null;
  const lift = face === "hungry" ? 4 : 5.5;
  return (
    <Line
      d={`M${left[0] - 8} ${left[1] - 9}l14-${lift}M${right[0] + 8} ${right[1] - 9}l-14-${lift}`}
      width={2.6}
      opacity={0.85}
    />
  );
}

/** Drawn around 0, 0. */
function Mouth({ face, hasIncisors }: { face: Face; hasIncisors: boolean }) {
  switch (face) {
    case "content":
      return <Line d="M-7-2q7 6.5 14 0" width={2.6} />;
    case "sleeping":
      return <Line d="M-5-2q5 6.5 10 0" width={2.6} />;
    case "happy":
      return (
        <>
          <path d="M-9-3Q0 10 9-3Z" fill="var(--ruby-deep)" />
          {hasIncisors ? (
            <path d="M-3.3-2.8h3v4h-3ZM.3-2.8h3v4h-3Z" fill="white" />
          ) : (
            <ellipse cy="2.2" rx="4" ry="1.8" fill="var(--ruby-bright)" />
          )}
        </>
      );
    case "hungry":
      return <ellipse cy="1" rx="4" ry="5" fill="var(--ruby-deep)" />;
    case "starving":
      return <Line d="M-7 3q7-6.5 14 0" width={2.6} />;
    case "eating":
      return <ellipse className="creature-chomp" rx="7" ry="5.5" fill="var(--ruby-deep)" />;
  }
}

function Line({ d, width, opacity }: { d: string; width: number; opacity?: number }) {
  return (
    <path d={d} fill="none" stroke={ink} strokeWidth={width} strokeLinecap="round" opacity={opacity} />
  );
}
