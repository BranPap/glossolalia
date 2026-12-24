import { useId } from "react";
import { Sparkle } from "./Sparkle";

type Point = readonly [x: number, y: number];

// Things creatures wear, by shop item id. They're drawn on the creature's own
// canvas and placed from its head and centre, so each fits every creature.

interface HatProps {
  id: string;
  top: Point;
  width: number;
  fromBehind?: boolean;
}

export function Hat({ id, top: [x, y], width, fromBehind = false }: HatProps) {
  return id === "hat.gcap" ? <GCap x={x} y={y} w={width} fromBehind={fromBehind} /> : null;
}

/** From GCapArt in HatArt.swift: a purple cap with a gold G, its bill toward the viewer. */
function GCap({ x, y, w, fromBehind }: { x: number; y: number; w: number; fromBehind: boolean }) {
  // Drawn around the middle of the brim, where the crown meets the head.
  const rx = w * 0.36;
  const ry = w * 0.34;
  const bill = rx * 1.1;
  const billY = w * 0.015;
  const tilt = (-4 * Math.PI) / 180;
  const sideTop = `${rx * Math.cos((295 * Math.PI) / 180)} ${ry * Math.sin((295 * Math.PI) / 180)}`;
  const seam = (side: number) =>
    `M${rx * side * 0.672} 0Q${rx * side * 0.462} ${-ry * 0.7} 0 ${-ry}`;
  const crescent = (depth: number, inner: number) =>
    `M${bill} 0A${bill} ${depth} 0 0 1 ${-bill} 0A${bill} ${inner} 0 0 0 ${bill} 0Z`;

  const r = w * 0.095;
  const onArc = (degrees: number) =>
    `${r * Math.cos((degrees * Math.PI) / 180)} ${r * Math.sin((degrees * Math.PI) / 180)}`;
  // The letter moves with the tilt but stays upright.
  const letter = `translate(${ry * 0.48 * Math.sin(tilt)} ${-ry * 0.48 * Math.cos(tilt)})`;

  return (
    <g transform={`translate(${x} ${y + w * 0.1})`} strokeLinecap="round" strokeLinejoin="round">
      <g transform="rotate(-4)">
        <path d={`M${-rx} 0A${rx} ${ry} 0 0 1 ${rx} 0Z`} fill="var(--amethyst-mid)" />
        <path
          d={`M${sideTop}A${rx} ${ry} 0 0 1 ${rx} 0Q${rx * 0.62} ${-ry * 0.45} ${sideTop}Z`}
          fill="var(--amethyst-dark)"
        />
        <path
          d={seam(-1) + seam(1)}
          fill="none"
          stroke="var(--ink-black)"
          strokeOpacity="0.45"
          strokeWidth={w * 0.012}
        />
        <ellipse cy={-ry - w * 0.005} rx={w * 0.035} ry={w * 0.025} fill="var(--amethyst-dark)" />
      </g>
      {fromBehind ? (
        <path
          transform="rotate(-4)"
          d={`M${-rx * 0.36} 0A${rx * 0.36} ${ry * 0.42} 0 0 1 ${rx * 0.36} 0`}
          fill="var(--ink-black)"
          fillOpacity="0.6"
          stroke="var(--amethyst-dark)"
          strokeWidth={w * 0.03}
        />
      ) : (
        <>
          <path
            transform={letter}
            d={`M${onArc(35)}A${r} ${r} 0 1 1 ${onArc(330)}M${r * 0.05} ${r * 0.05}H${r * 0.98}V${r * 0.62}`}
            fill="none"
            stroke="var(--citrine-mid)"
            strokeWidth={w * 0.034}
          />
          <g transform="rotate(-4)">
            <path transform={`translate(0 ${billY})`} d={crescent(w * 0.12, w * 0.035)} fill="var(--ink-black)" />
            <path d={crescent(w * 0.09, w * 0.02)} fill="var(--amethyst-dark)" />
            <path
              d={`M${rx * 0.96} ${w * 0.026}A${rx * 1.02} ${w * 0.07} 0 0 1 ${-rx * 0.96} ${w * 0.026}`}
              fill="none"
              stroke="white"
              strokeOpacity="0.18"
              strokeWidth={w * 0.015}
            />
          </g>
        </>
      )}
    </g>
  );
}

interface AuraProps {
  id: string;
  center: Point;
  /** The far half of the ring goes behind the creature, the near half in front. */
  layer: "back" | "front";
}

export function Aura({ id, center, layer }: AuraProps) {
  return id === "aura.sparkles" ? <GoldSparkles center={center} layer={layer} /> : null;
}

const ring = { rx: 86, ry: 56 };
const squash = ring.ry / ring.rx;
/** How bright each sparkle is when nothing moves. */
const stillOpacity = [0.55, 0.98, 0.78, 0.24, 0.15, 0.65];

/** From AuraLayer in CreatureAppearance.swift: six sparkles slowly circling. */
function GoldSparkles({ center: [x, y], layer }: Omit<AuraProps, "id">) {
  const half = useId();
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={half}>
        <rect x="-110" y={layer === "back" ? -90 : 0} width="220" height="90" />
      </clipPath>
      <g clipPath={`url(#${half})`}>
        <g transform={`scale(1 ${squash})`}>
          <g className="aura-ring">
            {stillOpacity.map((opacity, i) => (
              <g key={i} transform={`rotate(${i * 60}) translate(${ring.rx}) rotate(${-i * 60})`}>
                <g className="aura-upright">
                  <g transform={`scale(5 ${6.25 / squash})`}>
                    <g
                      className="aura-twinkle"
                      opacity={opacity}
                      style={{ animationDelay: `${-0.59 * i}s` }}
                    >
                      <Sparkle />
                    </g>
                  </g>
                </g>
              </g>
            ))}
          </g>
        </g>
      </g>
    </g>
  );
}
