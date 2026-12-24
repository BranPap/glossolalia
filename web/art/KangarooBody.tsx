import type { Coat } from "./colour";

const cream = "var(--amber-pale)";
const creamShade = "var(--citrine-pale)";
const claw = "var(--ruby-deep)";
const sides = [-1, 1];

/** Kix, a tree kangaroo: small round ears, a creamy face and belly, and a long ringed tail. */
export function KangarooBody({ coat }: { coat: Coat }) {
  return (
    <>
      <ellipse cx="100" cy="161" rx="58" ry="7" fill="var(--night-deep)" opacity="0.45" />
      <Tail d="M126 148Q168 166 186 148" tip={[186, 148]} coat={coat} />
      {sides.map((side) => (
        <g key={side}>
          <ellipse cx={100 + side * 27} cy="138" rx="19" ry="21" fill={coat.dark} />
          <ellipse cx={100 + side * 20} cy="156" rx="15" ry="6.5" fill={coat.darker} />
          <ellipse cx={100 + side * 20} cy="155" rx="13" ry="5" fill={coat.dark} />
          <Claws x={100 + side * 20} y={159} spread={6} length={2.5} />
        </g>
      ))}
      <ellipse cx="100" cy="122" rx="33" ry="36" fill={coat.base} />
      <ellipse cx="100" cy="127" rx="21" ry="27" fill={cream} />
      <path
        d="M86 138Q100 146 114 138"
        fill="none"
        stroke={creamShade}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {sides.map((side) => {
        const arm = `M${100 + side * 25} 104Q${100 + side * 28} 123 ${100 + side * 13} 134`;
        return (
          <g key={side} fill="none" strokeLinecap="round">
            <path d={arm} stroke={coat.base} strokeWidth="11" />
            <path d={arm} stroke={coat.light} strokeWidth="3" opacity="0.5" />
            <circle cx={100 + side * 13} cy="134" r="6.5" fill={coat.dark} />
            <Claws x={100 + side * 13} y={138} spread={3} length={3.5} />
          </g>
        );
      })}
      {sides.map((side) => (
        <g key={side}>
          <ellipse cx={100 + side * 25} cy="50" rx="9.5" ry="10" fill={coat.dark} />
          <ellipse cx={100 + side * 25} cy="51" rx="5.5" ry="6" fill="var(--pink)" />
        </g>
      ))}
      <ellipse cx="100" cy="75" rx="31" ry="27" fill={coat.soft} />
      <ellipse cx="88" cy="62" rx="8" ry="3.6" fill={coat.lighter} opacity="0.55" />
      <ellipse cx="100" cy="85" rx="21" ry="16" fill={cream} />
      <ellipse cx="100" cy="83" rx="5" ry="3.6" fill="var(--ruby-deep)" />
      <ellipse cx="98.5" cy="81.9" rx="1.6" ry="0.9" fill="white" opacity="0.45" />
    </>
  );
}

/** Kix from behind, with the whorl of fur that lets rain run off a tree kangaroo's back. */
export function KangarooBack({ coat }: { coat: Coat }) {
  return (
    <>
      <ellipse cx="100" cy="161" rx="58" ry="7" fill="var(--night-deep)" opacity="0.45" />
      {sides.map((side) => (
        <g key={side}>
          <ellipse cx={100 + side * 24} cy="157" rx="13" ry="5.5" fill={coat.darker} />
          <path
            d={`M${100 + side * 25} 104Q${100 + side * 37} 118 ${100 + side * 31} 130`}
            fill="none"
            stroke={coat.dark}
            strokeWidth="11"
            strokeLinecap="round"
          />
        </g>
      ))}
      <ellipse cx="100" cy="121" rx="34" ry="37" fill={coat.base} />
      {sides.map((side) => (
        <ellipse key={side} cx={100 + side * 25} cy="139" rx="20" ry="20" fill={coat.dark} />
      ))}
      <ellipse cx="100" cy="136" rx="21" ry="24" fill={coat.base} />
      <path
        d="M100 121a3 3 0 0 1 4 4a7 7 0 0 1-11-3a10 10 0 0 1 15-9a13 13 0 0 1 5 15"
        fill="none"
        stroke={coat.light}
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.75"
      />
      <Tail d="M104 146Q168 168 160 102" tip={[160, 102]} coat={coat} />
      {sides.map((side) => (
        <ellipse key={side} cx={100 + side * 25} cy="50" rx="9.5" ry="10" fill={coat.dark} />
      ))}
      <ellipse cx="100" cy="75" rx="31" ry="27" fill={coat.soft} />
      <path
        d="M76 92Q100 108 124 92"
        fill="none"
        stroke={coat.dark}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.45"
      />
      <path
        d="M95 54l2 8M100 52v10M105 54l-2 8"
        stroke={coat.dark}
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.5"
      />
    </>
  );
}

function Tail({ d, tip: [x, y], coat }: { d: string; tip: [number, number]; coat: Coat }) {
  return (
    <g fill="none">
      <path d={d} stroke={coat.base} strokeWidth="11" strokeLinecap="round" />
      <path d={d} stroke={coat.dark} strokeWidth="11" strokeDasharray="6 6" strokeDashoffset="6" />
      <circle cx={x} cy={y} r="5.5" fill={creamShade} />
    </g>
  );
}

function Claws({ x, y, spread, length }: { x: number; y: number; spread: number; length: number }) {
  return (
    <path
      d={[-spread, 0, spread].map((dx) => `M${x + dx} ${y}v${length}`).join("")}
      stroke={claw}
      strokeWidth="1.1"
      strokeLinecap="round"
    />
  );
}
