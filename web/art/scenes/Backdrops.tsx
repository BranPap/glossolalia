import type { ComponentType } from "react";
import type { Coat } from "../colour";
import { Sparkle } from "../Sparkle";

// Placeholder backdrops on a 360 × 240 canvas. Characters stand at y = 205.

interface Backdrop {
  /** `hidesSun` leaves the backdrop's own sun out, when the sentence puts something in the sky. */
  Art: ComponentType<{ coat: Coat; hidesSun?: boolean }>;
  /** Drawn over the characters, such as water around their feet. */
  Front?: ComponentType<{ coat: Coat }>;
  natural: string;
}

const Canvas = ({ fill }: { fill: string }) => <rect width="360" height="240" fill={fill} />;

/** Where a sentence names no place, unless its verb belongs in the street. */
function Stage({ coat }: { coat: Coat }) {
  return (
    <>
      <Canvas fill="var(--amethyst-deep)" />
      <path d="M150 0H290L345 240H95Z" fill="var(--citrine-pale)" opacity="0.13" />
      <path d="M0 172H360V240H0Z" fill="var(--wood)" />
      <path d="M0 172H360M0 192H360M0 216H360" stroke="var(--wood-dark)" strokeWidth="2" />
      <ellipse cx="225" cy="207" rx="125" ry="20" fill="var(--citrine-pale)" opacity="0.28" />
      {[0, 1].map((side) => (
        <g key={side} transform={side ? "translate(360) scale(-1 1)" : undefined}>
          <path d="M0 0H62Q58 110 30 190H0Z" fill={coat.base} />
          <path d="M16 0Q18 100 8 190M34 0Q34 100 20 190M50 0Q50 90 32 160" stroke={coat.dark} strokeWidth="5" fill="none" />
        </g>
      ))}
      <path d="M0 0H360V18Q330 38 300 20Q270 38 240 20Q210 38 180 20Q150 38 120 20Q90 38 60 20Q30 38 0 18Z" fill={coat.soft} />
    </>
  );
}

/** Where something is observed, if the sentence names no place. The sky has room for the moon. */
function Street({ coat }: { coat: Coat }) {
  return (
    <>
      <Canvas fill="var(--amethyst-deep)" />
      {[[24, 26, 2.4], [104, 40, 2], [168, 18, 2.6], [222, 44, 2], [346, 24, 2.2]].map(([x, y, size]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
          <Sparkle fill="var(--citrine-pale)" />
        </g>
      ))}
      {[[-6, 82, 92], [76, 74, 72], [150, 84, 98], [234, 70, 66], [304, 64, 80]].map(([x, width, height], i) => (
        <g key={x} transform={`translate(${x} 172)`}>
          <path d={`M0 0V${-height!}H${width}V0Z`} fill={i % 2 ? coat.light : coat.base} />
          <path d={`M-3 ${-height!}H${width! + 3}`} stroke={coat.dark} strokeWidth="6" />
          {[0.26, 0.74].map((across) => (
            <rect key={across} x={width! * across - 7} y={16 - height!} width="14" height="18" fill="var(--citrine-pale)" />
          ))}
          <path d={`M${width! / 2 - 8} 0V-28H${width! / 2 + 8}V0Z`} fill={coat.dark} />
        </g>
      ))}
      <path d="M0 172H360V216H0Z" fill="var(--slate-bright)" />
      <path d="M40 172L28 216M112 172L104 216M184 172V216M256 172L264 216M328 172L340 216" stroke="var(--slate-mid)" strokeWidth="2" />
      <path d="M0 216H360V240H0Z" fill="var(--slate-dark)" />
      <path d="M0 216H360" stroke="var(--slate-mid)" strokeWidth="5" />
      <path d="M10 230H350" stroke="var(--amber-pale)" strokeWidth="3" strokeDasharray="26 18" />
    </>
  );
}

/** The moon as something to look at, centred on 0, 0. As a place, it's the ground. */
export const FullMoon = ({ coat }: { coat: Coat }) => (
  <>
    <circle r="37" fill={coat.lighter} opacity="0.22" />
    <circle r="30" fill={coat.base} />
    {[[-10, -9, 7], [11, 3, 9], [-7, 14, 5], [9, -17, 4]].map(([x, y, r]) => (
      <circle key={x} cx={x} cy={y} r={r} fill={coat.dark} />
    ))}
  </>
);

/** The sun, centred on 0, 0. It's only ever in the sky. */
export const Sun = ({ coat }: { coat: Coat }) => (
  <>
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d="M-4-31L0-41L4-31Z" fill={coat.light} transform={`rotate(${i * 30})`} />
    ))}
    <circle r="28" fill={coat.base} />
    <circle r="20" fill={coat.lighter} opacity="0.5" />
  </>
);

/** A house with a garden path. Its walls take the colour. */
function House({ coat }: { coat: Coat }) {
  return (
    <>
      <Canvas fill="var(--sapphire-pale)" />
      <path d="M0 158Q180 132 360 158V240H0Z" fill="var(--emerald-dark)" />
      <path d="M200 240Q232 200 238 176H274Q286 200 330 240Z" fill="var(--amber-pale)" />
      <path d="M308 60V24H328V76Z" fill="var(--wood-dark)" />
      <path d="M168 178V84H344V178Z" fill={coat.base} />
      <path d="M150 90L256 16L362 90Z" fill="var(--wood)" stroke="var(--wood-dark)" strokeWidth="5" strokeLinejoin="round" />
      <path d="M238 178V124H274V178Z" fill="var(--wood-dark)" />
      <circle cx="267" cy="152" r="2.6" fill="var(--citrine-pale)" />
      {[202, 310].map((x) => (
        <g key={x} transform={`translate(${x} 122)`}>
          <rect x="-16" y="-16" width="32" height="32" fill="var(--citrine-pale)" stroke={coat.darker} strokeWidth="4" />
          <path d="M0-16V16M-16 0H16" stroke={coat.darker} strokeWidth="3" />
        </g>
      ))}
    </>
  );
}

/** Open water to the horizon. */
function Sea({ coat }: { coat: Coat }) {
  return (
    <>
      <Canvas fill="var(--sapphire-pale)" />
      <path d="M200 40q12-16 28-4q18-10 26 8q14 2 8 12H196q-12-8 4-16Z" fill="white" />
      <path d="M0 100H360V240H0Z" fill={coat.light} />
      <path d="M0 140Q90 128 180 140T360 140V240H0Z" fill={coat.soft} />
      <path d="M40 116h34M130 122h44M236 114h30M306 126h36M96 158h40M220 164h46" stroke={coat.lighter} strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

function Farm({ coat, hidesSun }: { coat: Coat; hidesSun?: boolean }) {
  return (
    <>
      <Canvas fill="var(--sapphire-bright)" />
      {!hidesSun && <circle cx="318" cy="38" r="20" fill="var(--citrine-pale)" />}
      <path d="M20 44q10-14 24-4q16-10 22 6q12 2 8 10H18q-10-6 2-12Z" fill="white" opacity="0.85" />
      <path d="M0 150Q80 100 180 138T360 118V240H0Z" fill={coat.light} />
      <g transform="translate(76 144)">
        <path d="M-34 0V-42L0-68L34-42V0Z" fill="var(--ruby-mid)" />
        <path d="M-40-38L0-70L40-38" fill="none" stroke="var(--ruby-deep)" strokeWidth="7" strokeLinejoin="round" />
        <path d="M-14 0V-28H14V0ZM-14-28L14 0M14-28L-14 0" fill="var(--ruby-mid)" stroke="var(--amber-pale)" strokeWidth="2.6" />
        <circle cy="-46" r="6" fill="var(--amber-pale)" />
      </g>
      <path d="M0 176Q120 146 360 168V240H0Z" fill={coat.base} />
      <g stroke="var(--amber-pale)" strokeWidth="5" strokeLinecap="round">
        <path d="M120 152H356M120 164H356" />
        {[130, 170, 210, 250, 290, 330].map((x) => (
          <path key={x} d={`M${x} 142V174`} />
        ))}
      </g>
      {[[150, 226], [205, 222], [262, 230], [330, 220]].map(([x, y]) => (
        <path key={x} d={`M${x! - 5} ${y! - 9}L${x} ${y}L${x! + 5} ${y! - 9}M${x} ${y! - 12}V${y}`} stroke={coat.dark} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      ))}
    </>
  );
}

function Moon({ coat }: { coat: Coat }) {
  return (
    <>
      <Canvas fill="var(--amethyst-deep)" />
      {[[30, 30, 3], [92, 60, 2], [128, 22, 2.6], [186, 14, 2], [210, 46, 2.4], [345, 70, 2.6], [58, 92, 2]].map(
        ([x, y, size]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
            <Sparkle fill="var(--citrine-pale)" />
          </g>
        ),
      )}
      <g transform="translate(66 42)">
        <circle r="24" fill="var(--sapphire-mid)" />
        <path d="M-18-14Q-4-24 4-14Q0-4-10-2Q-14 6-20 2ZM4 4Q16-4 21 4Q16 18 6 18Q0 10 4 4Z" fill="var(--emerald-mid)" />
      </g>
      <path d="M0 126Q180 70 360 116V240H0Z" fill={coat.base} />
      {[[150, 122, 15], [330, 142, 17], [214, 226, 24], [120, 178, 13], [340, 216, 16]].map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <ellipse rx={r} ry={r! * 0.36} fill={coat.dark} />
          <ellipse cy={r! * 0.1} rx={r! * 0.86} ry={r! * 0.24} fill={coat.soft} opacity="0.7" />
        </g>
      ))}
    </>
  );
}

const farTrees = [10, 62, 112, 160, 206, 252, 300, 348];
const nearTrees = [[84, 1], [140, 0.86], [318, 1.08]] as const;

function Forest({ coat }: { coat: Coat }) {
  return (
    <>
      <Canvas fill={coat.lighter} />
      {farTrees.map((x, i) => (
        <path key={x} d={`M${x - 34} 172L${x} ${24 + (i % 3) * 18}L${x + 34} 172Z`} fill={coat.light} />
      ))}
      <path d="M0 160Q180 138 360 160V240H0Z" fill={coat.dark} />
      {nearTrees.map(([x, scale]) => (
        <g key={x} transform={`translate(${x} 182) scale(${scale})`}>
          <rect x="-6" y="-30" width="12" height="32" rx="3" fill={coat.darker} />
          <path d="M-40-22L0-88L40-22Z" fill={coat.base} />
          <path d="M-33-56L0-112L33-56Z" fill={coat.base} />
          <path d="M-25-88L0-134L25-88Z" fill={coat.soft} />
        </g>
      ))}
      <path d="M0 192Q180 176 360 192V240H0Z" fill={coat.dark} />
      {[[180, 226], [250, 230], [338, 216]].map(([x, y]) => (
        <path key={x} d={`M${x! - 6} ${y! - 8}Q${x} ${y! - 4} ${x} ${y}Q${x} ${y! - 6} ${x! + 6} ${y! - 10}`} fill="none" stroke={coat.light} strokeWidth="2.6" strokeLinecap="round" />
      ))}
    </>
  );
}

function Cave({ coat }: { coat: Coat }) {
  return (
    <>
      <Canvas fill={coat.darker} />
      <path d="M30 200Q24 60 180 44T338 200Z" fill={coat.dark} />
      <path d="M66 200Q70 96 188 78T306 200Z" fill={coat.base} opacity="0.75" />
      <path d="M0 0H360V26L342 66L326 28L300 54L284 24L262 40L246 18L190 24L172 50L152 22L128 78L104 26L84 46L66 24L40 92L18 40L0 70Z" fill={coat.darker} />
      <path d="M0 186Q180 164 360 188V240H0Z" fill={coat.soft} />
      <path d="M322 196L334 142L350 196ZM344 200L356 164L366 200Z" fill={coat.dark} />
      {[[148, 178, "var(--emerald-bright)"], [312, 190, "var(--amethyst-bright)"]].map(([x, y, crystal]) => (
        <path
          key={x}
          className="scene-glow"
          d={`M${x} ${y}l-9-8 4-17 6 10 5-20 8 21 4-6 2 15-8 5Z`}
          fill={crystal as string}
        />
      ))}
    </>
  );
}

function River({ coat }: { coat: Coat }) {
  return (
    <>
      <Canvas fill="var(--sapphire-bright)" />
      <path d="M-10 118L52 44L104 104L160 34L232 112L296 58L370 120V240H-10Z" fill="var(--sapphire-mid)" />
      <path d="M38 61L52 44L67 61L58 58L51 65ZM141 58L160 34L181 57L170 55L160 65L150 55Z" fill="white" opacity="0.85" />
      <path d="M0 112Q90 88 190 108T360 98V240H0Z" fill="var(--emerald-dark)" />
      {[[24, 122], [128, 116], [338, 114]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <rect x="-3" y="-12" width="6" height="14" fill="var(--wood-dark)" />
          <circle cy="-22" r="14" fill="var(--emerald-dark)" />
        </g>
      ))}
      <path d="M0 146Q100 128 200 142T360 134V240H0Z" fill={coat.base} />
      <path d="M0 146Q100 128 200 142T360 134V142Q280 150 200 150T0 155Z" fill="var(--amber-pale)" />
      <path d="M110 166h34M170 176h48M282 164h36M316 184h30" stroke={coat.lighter} strokeWidth="3" strokeLinecap="round" opacity="0.8" />
    </>
  );
}

function RiverFront({ coat }: { coat: Coat }) {
  return (
    <g className="scene-drift">
      <path d="M-20 199Q0 193 20 199T60 199T100 199T140 199T180 199T220 199T260 199T300 199T340 199T380 199V240H-20Z" fill={coat.base} opacity="0.88" />
      <path d="M-20 199Q0 193 20 199T60 199T100 199T140 199T180 199T220 199T260 199T300 199T340 199T380 199" fill="none" stroke={coat.lighter} strokeWidth="3" />
      <path d="M130 216h30M206 224h44M300 214h28" stroke={coat.lighter} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
    </g>
  );
}

function Beach({ coat, hidesSun }: { coat: Coat; hidesSun?: boolean }) {
  return (
    <>
      <Canvas fill="var(--sapphire-bright)" />
      {!hidesSun && <circle cx="122" cy="34" r="17" fill="var(--citrine-pale)" />}
      <path d="M0 104H360V170H0Z" fill="var(--sapphire-mid)" />
      <path d="M150 116h30M220 126h40M306 114h26M110 134h26" stroke="var(--sapphire-pale)" strokeWidth="3" strokeLinecap="round" />
      <path d="M0 160Q60 146 130 158T260 154T360 150V240H0Z" fill="var(--sapphire-pale)" />
      <path d="M0 167Q60 153 130 165T260 161T360 157V240H0Z" fill={coat.base} />
      <path d="M18 172Q30 120 22 84" stroke="var(--wood)" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M22 84Q-6 66-20 92Q2 82 22 84Q46 58 70 84Q44 78 22 84Q18 52 44 44Q34 62 22 84Q8 56-14 56Q8 66 22 84Z" fill="var(--emerald-dark)" />
      <circle cx="26" cy="90" r="5" fill="var(--wood-dark)" />
      <g transform="translate(344 216)">
        <path d="M0-11l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z" fill="var(--ruby-bright)" />
      </g>
      <path d="M142 228q8-10 16 0ZM232 224q7-9 14 0Z" fill="var(--amber-pale)" stroke={coat.dark} strokeWidth="1.5" />
    </>
  );
}

/** A gallery: framed pictures, a vase on a plinth and a rope. The walls take the colour. */
function Museum({ coat }: { coat: Coat }) {
  return (
    <>
      <Canvas fill={coat.light} />
      <path d="M0 0H360V14H0Z" fill={coat.dark} />
      <path d="M0 150H360V176H0Z" fill={coat.soft} />
      <path d="M0 174H360V240H0Z" fill="var(--wood)" />
      <path d="M0 176H360M0 198H360M0 222H360" stroke="var(--wood-dark)" strokeWidth="2" />
      {[[34, 40, 66, 52], [140, 30, 84, 66], [264, 40, 60, 52]].map(([x, y, width, height], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <rect width={width} height={height} fill="var(--citrine-mid)" stroke="var(--citrine-deep)" strokeWidth="2" />
          <rect x="6" y="6" width={width! - 12} height={height! - 12} fill={["var(--sapphire-pale)", "var(--amber-pale)", "var(--amethyst-pale)"][i]} />
          <path
            d={`M6 ${height! - 6}L${width! * 0.38} ${height! * 0.42}L${width! * 0.6} ${height! * 0.7}L${width! * 0.76} ${height! * 0.52}L${width! - 6} ${height! - 6}Z`}
            fill={["var(--emerald-mid)", "var(--amber-dark)", "var(--amethyst-dark)"][i]}
          />
          <circle cx={width! * 0.74} cy={height! * 0.32} r="5" fill="var(--amber-pale)" />
        </g>
      ))}
      <path d="M314 178H350V126H314Z" fill="var(--amethyst-pale)" stroke="var(--slate-bright)" strokeWidth="2" />
      <path d="M322 126Q312 108 326 98V90H338V98Q352 108 342 126Z" fill="var(--sapphire-mid)" />
      <path d="M320 110H344" stroke="var(--amber-pale)" strokeWidth="3" />
      <path d="M20 160Q60 182 100 160Q140 182 180 160" fill="none" stroke="var(--ruby-deep)" strokeWidth="5" />
      {[20, 100, 180].map((x) => (
        <path key={x} d={`M${x} 156V190M${x - 7} 191H${x + 7}`} stroke="var(--citrine-deep)" strokeWidth="5" strokeLinecap="round" />
      ))}
    </>
  );
}

/** A theatre seen from the stage: rows of seats and balconies, which take the colour. */
function Theatre({ coat }: { coat: Coat }) {
  return (
    <>
      <Canvas fill="var(--amethyst-deep)" />
      {[34, 82].map((y) => (
        <g key={y}>
          <path d={`M0 ${y}Q180 ${y + 26} 360 ${y}V${y + 24}Q180 ${y + 50} 0 ${y + 24}Z`} fill="var(--citrine-mid)" />
          <path d={`M0 ${y + 5}Q180 ${y + 31} 360 ${y + 5}V${y + 19}Q180 ${y + 45} 0 ${y + 19}Z`} fill={coat.dark} />
        </g>
      ))}
      {[128, 144, 160].map((y, row) => (
        <g key={y}>
          {Array.from({ length: 13 }, (_, i) => (
            <path
              key={i}
              d={`M${i * 30 - 14 + (row % 2) * 15} ${y + 26}v-18q0-9 12-9t12 9v18Z`}
              fill={row % 2 ? coat.soft : coat.base}
              stroke={coat.darker}
              strokeWidth="1.5"
            />
          ))}
        </g>
      ))}
      <path d="M0 180H360V240H0Z" fill="var(--wood)" />
      <path d="M0 180H360M0 200H360M0 222H360" stroke="var(--wood-dark)" strokeWidth="2" />
      {[70, 130, 190, 250, 310].map((x) => (
        <path key={x} d={`M${x - 9} 184a9 9 0 0 1 18 0Z`} fill="var(--citrine-pale)" />
      ))}
      <path d="M130 0H230L330 240H60Z" fill="var(--citrine-pale)" opacity="0.12" />
    </>
  );
}

/** A zoo: a gate with a paw print and fenced trees. The grass takes the colour. */
function Zoo({ coat }: { coat: Coat }) {
  return (
    <>
      <Canvas fill="var(--sapphire-bright)" />
      {[[20, 104], [86, 118], [330, 100], [276, 116]].map(([x, y]) => (
        <g key={x}>
          <path d={`M${x} 172V${y}`} stroke="var(--wood-dark)" strokeWidth="8" />
          <circle cx={x} cy={y! - 8} r="27" fill={coat.dark} />
          <circle cx={x! - 9} cy={y! - 15} r="14" fill={coat.soft} />
        </g>
      ))}
      <path d="M0 166Q180 154 360 166V240H0Z" fill={coat.base} />
      <path d="M130 240Q160 190 166 168H206Q216 190 250 240Z" fill="var(--amber-pale)" />
      {Array.from({ length: 25 }, (_, i) => i * 15).filter((x) => x < 136 || x > 232).map((x) => (
        <path key={x} d={`M${x} 176V132`} stroke="var(--slate-dark)" strokeWidth="4" strokeLinecap="round" />
      ))}
      <path d="M0 142H138M0 168H138M232 142H360M232 168H360" stroke="var(--slate-dark)" strokeWidth="4" />
      <path d="M138 176V72M232 176V72" stroke="var(--wood-dark)" strokeWidth="13" strokeLinecap="round" />
      <path d="M126 78Q185 30 244 78V56Q185 6 126 56Z" fill="var(--citrine-mid)" stroke="var(--wood-dark)" strokeWidth="3" />
      <g fill="var(--amber-deep)">
        <ellipse cx="185" cy="43" rx="8" ry="6.5" />
        {[[173, 35], [181, 28], [190, 28], [197, 35]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="3.4" />
        ))}
      </g>
    </>
  );
}

export const stage: Backdrop = { Art: Stage, natural: "var(--amethyst-mid)" };
export const street: Backdrop = { Art: Street, natural: "var(--slate-dark)" };

/** Every place that has a drawing, by its word. */
export const backdrops: Record<string, Backdrop> = {
  granja: { Art: Farm, natural: "var(--emerald-dark)" },
  luna: { Art: Moon, natural: "var(--slate-bright)" },
  bosque: { Art: Forest, natural: "var(--emerald-dark)" },
  río: { Art: River, Front: RiverFront, natural: "var(--sapphire-mid)" },
  casa: { Art: House, natural: "var(--ruby-pale)" },
  mar: { Art: Sea, Front: RiverFront, natural: "var(--sapphire-mid)" },
  playa: { Art: Beach, natural: "var(--amber-pale)" },
  cueva: { Art: Cave, natural: "var(--sapphire-dark)" },
  museo: { Art: Museum, natural: "var(--amethyst-mid)" },
  teatro: { Art: Theatre, natural: "var(--amethyst-mid)" },
  zoológico: { Art: Zoo, natural: "var(--emerald-mid)" },
};
