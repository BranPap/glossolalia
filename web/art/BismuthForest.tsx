import type { GroundProps } from "./Habitat";

const rainbow = ["var(--amethyst-bright)", "var(--sapphire-bright)", "var(--citrine-mid)", "var(--ruby-bright)", "var(--emerald-bright)", "var(--sapphire-mid)"];

/** Stair-stepped squares in bismuth's rainbow, 2 × 2 around 0, 0. `first` picks the outer colour. */
export function BismuthCrystal({
  first,
  tone = (colour) => colour,
}: {
  first: number;
  tone?: GroundProps["tone"];
}) {
  return [1, 0.76, 0.52, 0.28].map((r, i) => (
    <rect
      key={r}
      x={-r}
      y={-r}
      width={r * 2}
      height={r * 2}
      fill={tone(rainbow[(first + i) % rainbow.length]!)}
      stroke={tone("var(--amethyst-deep)")}
      strokeWidth="0.06"
    />
  ));
}

/** Where clusters grow, and how big each is. */
const clusters = [
  [60, 74, 1.5],
  [14, 122, 1.3],
  [64, 158, 1.4],
  [312, 96, 1.5],
  [350, 148, 1.2],
  [118, 35, 1],
  [236, 28, 1.1],
] as const;
/** The crystals in a cluster: position, size and turn. */
const crystals = [
  [-8, 5, 5, 17],
  [8, 4, 5.4, 26],
  [-3, -7, 4.2, 35],
  [5, -6, 3.8, 44],
  [0, 0, 6.6, 8],
] as const;
const moss = [
  [52, 48, 8],
  [88, 40, 9],
  [150, 32, 8],
  [196, 32, 9],
  [272, 36, 8],
  [308, 42, 7],
  [30, 88, 5],
  [48, 112, 4],
  [40, 182, 5],
  [330, 66, 5],
  [340, 124, 4],
  [326, 176, 5],
] as const;
const treeFerns = [
  { x: 262, height: 58 },
  { x: 112, height: 44 },
];

/** Kix's home: a cloud forest with bismuth growing on the bark. */
export function BismuthForest({ time, tone }: GroundProps) {
  const mist = time === "night" ? "var(--amethyst-pale)" : "white";
  return (
    <>
      <path d={ridge(118, 12)} fill={tone("var(--emerald-mid)")} />
      <ellipse cx="180" cy="134" rx="230" ry="9" fill={mist} opacity="0.3" />
      <path d={ridge(152, 10)} fill={tone("var(--emerald-dark)")} />
      <ellipse cx="180" cy="168" rx="230" ry="9" fill={mist} opacity="0.25" />

      {treeFerns.map(({ x, height }) => (
        <g key={x} fill="none" strokeLinecap="round">
          <path d={`M${x} 198V${198 - height}`} stroke={tone("var(--amber-deep)")} strokeWidth="5" />
          <path
            d={[-26, -17, 17, 26]
              .map((dx) => `M${x} ${198 - height}q${dx / 2} ${-14 + Math.abs(dx) / 5} ${dx} ${Math.abs(dx) / 4}`)
              .join("")}
            stroke={tone("var(--emerald-dark)")}
            strokeWidth="4"
          />
        </g>
      ))}

      <path d="M0 194Q90 186 180 192T360 192V900H0Z" fill={tone("var(--emerald-mid)")} />
      <path d="M0 212Q180 204 360 212V900H0Z" fill={tone("var(--emerald-dark)")} />

      <path d="M4 204Q16 190 18 -10H58Q54 190 68 204Z" fill={tone("var(--wood-dark)")} />
      <path d="M4 204Q16 190 18 -10H27Q24 190 18 204Z" fill={tone("var(--amber-deep)")} />
      <path d="M302 204Q316 190 312 -10H346Q350 190 362 204Z" fill={tone("var(--wood-dark)")} />
      <path d="M302 204Q316 190 312 -10H320Q326 190 316 204Z" fill={tone("var(--amber-deep)")} />
      <g fill="none" strokeLinecap="round">
        <path d="M40 54Q180 16 330 48" stroke={tone("var(--wood-dark)")} strokeWidth="9" />
        <path d="M54 54Q180 20 316 49" stroke={tone("var(--amber-deep)")} strokeWidth="3" />
        <path
          d="M76 50v18M98 44v12M136 38v20M168 36v13M208 36v17M256 39v12M288 45v20"
          stroke={tone("var(--emerald-bright)")}
          strokeWidth="1.4"
        />
      </g>
      {moss.map(([x, y, r]) => (
        <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.5} fill={tone("var(--emerald-mid)")} />
      ))}

      {clusters.map(([x, y, size], i) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${size} ${size * 0.8})`}>
          {crystals.map(([dx, dy, r, turn], j) => (
            <g key={dx} transform={`translate(${dx} ${dy}) rotate(${turn}) scale(${r})`}>
              <BismuthCrystal first={i + j} tone={tone} />
            </g>
          ))}
        </g>
      ))}
    </>
  );
}

/** A hillside of rounded treetops. */
function ridge(y: number, bump: number): string {
  const tops = Array.from({ length: 15 }, (_, i) => `q13 ${i % 3 === 0 ? -bump * 1.6 : -bump} 26 ${i % 4 < 2 ? 3 : -3}`);
  return `M-10 ${y}${tops.join("")}V210H-10Z`;
}
