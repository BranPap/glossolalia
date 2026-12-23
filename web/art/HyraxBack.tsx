import type { Coat } from "./colour";

/** Hop from behind, with the pale patch real hyraxes have in the middle of the back. */
export function HyraxBack({ coat }: { coat: Coat }) {
  return (
    <>
      <ellipse cx="100" cy="160" rx="68" ry="7.5" fill="var(--night-deep)" opacity="0.45" />
      {[62, 138].map((x) => (
        <ellipse key={x} cx={x} cy="155" rx="16" ry="7" fill={coat.darker} />
      ))}
      <ellipse cx="100" cy="117" rx="70" ry="44" fill={coat.base} />
      <path d="M44 138Q100 172 156 138Q140 160 100 161T44 138Z" fill={coat.dark} opacity="0.5" />
      {[69, 137].map((x) => (
        <circle key={x} cx={x} cy="50" r="10" fill={coat.dark} />
      ))}
      <ellipse cx="103" cy="78" rx="46" ry="38" fill={coat.soft} />
      <path
        d="M62 96Q103 128 144 96"
        fill="none"
        stroke={coat.dark}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.45"
      />
      <ellipse cx="101" cy="130" rx="9" ry="13" fill={coat.lighter} />
      <path
        d="M96 50l3 9M104 48v10M112 50l-3 9"
        stroke={coat.dark}
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.5"
      />
    </>
  );
}
