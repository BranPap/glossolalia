import type { Coat } from "./colour";

// Arms as cubic curves: start, two control points and end, then how far the tip curls.
type Arm = readonly [number, number, number, number, number, number, number, number, number];
const backArms: Arm[] = [
  [80, 112, 66, 128, 58, 142, 50, 148, -9],
  [120, 112, 134, 128, 142, 142, 150, 148, 9],
];
const frontArms: Arm[] = [
  [70, 110, 50, 118, 34, 132, 28, 140, -11],
  [90, 116, 86, 136, 76, 152, 66, 156, -9],
  [110, 116, 114, 136, 124, 152, 134, 156, 9],
  [130, 110, 150, 118, 166, 132, 172, 140, 11],
];
const mottles = [
  [100, 60, 8],
  [84, 74, 5],
  [117, 76, 6],
  [122, 50, 4],
  [98, 88, 4],
  [70, 62, 3.5],
] as const;
const suckers = [0.35, 0.55, 0.75, 0.92];

export function OctopusBody({ coat }: { coat: Coat }) {
  return (
    <>
      <ellipse cx="100" cy="162" rx="64" ry="6" fill="var(--night-deep)" opacity="0.45" />
      {backArms.map((arm) => (
        <ArmShape key={arm[0]} arm={arm} colour={coat.dark} width={12} />
      ))}
      {frontArms.map((arm) => (
        <g key={arm[0]}>
          <ArmShape arm={arm} colour={coat.base} width={14} />
          {suckers.map((t) => {
            const [x, y] = pointAlong(arm, t);
            return <circle key={t} cx={x} cy={y + 2.5} r="2.3" fill={coat.lighter} />;
          })}
        </g>
      ))}
      <ellipse cx="100" cy="100" rx="44" ry="22" fill={coat.base} />
      <ellipse cx="100" cy="68" rx="50" ry="46" fill={coat.base} />
      <ellipse
        cx="82"
        cy="46"
        rx="16"
        ry="10"
        transform="rotate(-20 82 46)"
        fill={coat.light}
        opacity="0.6"
      />
      <circle cx="118" cy="40" r="4" fill={coat.lighter} opacity="0.7" />
      <circle cx="128" cy="54" r="3" fill={coat.lighter} opacity="0.6" />
      <circle cx="72" cy="62" r="2.6" fill={coat.lighter} opacity="0.6" />
    </>
  );
}

/** Oli from behind: no suckers, eyes that bulge past the sides of the head, and mottled skin. */
export function OctopusBack({ coat }: { coat: Coat }) {
  return (
    <>
      <ellipse cx="100" cy="162" rx="64" ry="6" fill="var(--night-deep)" opacity="0.45" />
      {frontArms.map((arm) => (
        <ArmShape key={arm[0]} arm={arm} colour={coat.dark} width={13} />
      ))}
      {backArms.map((arm) => (
        <ArmShape key={arm[0]} arm={arm} colour={coat.base} width={15} />
      ))}
      <ellipse cx="100" cy="104" rx="44" ry="22" fill={coat.base} />
      {[54, 146].map((x) => (
        <ellipse key={x} cx={x} cy="86" rx="9" ry="10" fill={coat.soft} />
      ))}
      <ellipse cx="100" cy="68" rx="50" ry="46" fill={coat.base} />
      <path
        d="M62 104Q100 122 138 104"
        fill="none"
        stroke={coat.dark}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.45"
      />
      {mottles.map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill={coat.dark} opacity="0.35" />
      ))}
      <ellipse
        cx="82"
        cy="42"
        rx="16"
        ry="9"
        transform="rotate(-20 82 42)"
        fill={coat.light}
        opacity="0.6"
      />
    </>
  );
}

function ArmShape({ arm, colour, width }: { arm: Arm; colour: string; width: number }) {
  const [x0, y0, x1, y1, x2, y2, x, y, curl] = arm;
  const r = Math.abs(curl);
  return (
    <g fill="none" stroke={colour} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${x0} ${y0}C${x1} ${y1} ${x2} ${y2} ${x} ${y}`} strokeWidth={width} />
      <path
        d={`M${x} ${y}Q${x + curl * 1.25} ${y + r * 0.35} ${x + curl} ${y - r}Q${x + curl} ${y - r * 1.9} ${x + curl * 0.05} ${y - r * 1.45}`}
        strokeWidth={width * 0.55}
      />
    </g>
  );
}

function pointAlong([x0, y0, x1, y1, x2, y2, x3, y3]: Arm, t: number): [number, number] {
  const u = 1 - t;
  const along = (a: number, b: number, c: number, d: number) =>
    u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * d;
  return [along(x0, x1, x2, x3), along(y0, y1, y2, y3)];
}
