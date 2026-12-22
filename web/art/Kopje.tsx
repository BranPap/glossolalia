import type { GroundProps } from "./Habitat";

/** Hop's home, a rock outcrop. */
export function Kopje({ time, tone }: GroundProps) {
  return (
    <>
      <path
        d="M0 176Q70 146 150 168Q260 140 360 164V900H0Z"
        fill={tone(time === "dusk" ? "#C9A079" : "#CDBB92")}
      />
      <path
        d="M78 232Q82 186 104 172Q180 164 256 172Q280 186 284 232V900H78Z"
        fill={tone("#A89C8F")}
      />
      <path d="M104 172Q180 164 256 172Q180 186 104 180Z" fill={tone("#BCB1A4")} />
      <g fill="none" strokeLinecap="round">
        <path
          d="M128 190L138 206L132 220M230 192L222 210M196 214L204 228"
          stroke={tone("#857868")}
          strokeWidth="2"
        />
        <path
          d={[30, 52, 318, 340]
            .map(
              (x) =>
                `M${x - 6} 232q0-10.8-5-18M${x} 232q0-14.4 1-24M${x + 6} 232q0-9.6 6-16`,
            )
            .join("")}
          stroke={tone("#7E9F5E")}
          strokeWidth="3"
        />
      </g>
    </>
  );
}
