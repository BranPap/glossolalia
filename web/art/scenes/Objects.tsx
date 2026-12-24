import type { Coat } from "../colour";
import type { Thing } from "./Sound";

// Placeholder things that make no sound, drawn from their feet at 0, 0.

/** A car facing whoever is on its left. */
function Car({ coat }: { coat: Coat }) {
  return (
    <>
      <path d="M-28-42L-14-66Q-12-69-8-69H20Q24-69 26-66L40-42Z" fill={coat.dark} />
      <path d="M-20-43L-9-62H4V-43ZM9-43V-62H19L30-43Z" fill="var(--sapphire-pale)" />
      <path d="M-56-12V-30Q-56-40-46-41L-26-44H40Q54-43 56-32V-12Z" fill={coat.base} />
      <path d="M-56-20H56" stroke={coat.dark} strokeWidth="3" />
      <path d="M10-34H18" stroke={coat.darker} strokeWidth="3" strokeLinecap="round" />
      <circle cx="-51" cy="-30" r="4.5" fill="var(--citrine-pale)" />
      {[-32, 32].map((x) => (
        <g key={x} transform={`translate(${x} -11)`}>
          <circle r="12" fill="var(--ink-black)" />
          <circle r="5" fill="var(--slate-bright)" />
        </g>
      ))}
    </>
  );
}

/** Things a character can only look at or adore, by their word. */
export const objects: Record<string, Thing> = {
  carro: { Art: Car, natural: "var(--amber-mid)" },
};
