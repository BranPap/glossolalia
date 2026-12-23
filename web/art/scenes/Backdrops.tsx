import type { ComponentType } from "react";
import type { Coat } from "../colour";
import { Sparkle } from "../Sparkle";

// Placeholder backdrops on a 360 × 240 canvas. Characters stand at y = 205.

type Backdrop = { Art: ComponentType<{ coat: Coat }>; natural: string };

const Canvas = ({ fill }: { fill: string }) => <rect width="360" height="240" fill={fill} />;

/** Where a sentence names no place. */
function Stage({ coat }: { coat: Coat }) {
  return (
    <>
      <Canvas fill="#4A2A5E" />
      <path d="M150 0H290L345 240H95Z" fill="#FFE9B8" opacity="0.13" />
      <path d="M0 172H360V240H0Z" fill="#A66E4A" />
      <path d="M0 172H360M0 192H360M0 216H360" stroke="#8A5738" strokeWidth="2" />
      <ellipse cx="225" cy="207" rx="125" ry="20" fill="#FFE9B8" opacity="0.28" />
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

function Farm({ coat }: { coat: Coat }) {
  return (
    <>
      <Canvas fill="#8CC5E3" />
      <circle cx="318" cy="38" r="20" fill="#FFE08A" />
      <path d="M20 44q10-14 24-4q16-10 22 6q12 2 8 10H18q-10-6 2-12Z" fill="white" opacity="0.85" />
      <path d="M0 150Q80 100 180 138T360 118V240H0Z" fill={coat.light} />
      <g transform="translate(76 144)">
        <path d="M-34 0V-42L0-68L34-42V0Z" fill="#C9483F" />
        <path d="M-40-38L0-70L40-38" fill="none" stroke="#7A2B2B" strokeWidth="7" strokeLinejoin="round" />
        <path d="M-14 0V-28H14V0ZM-14-28L14 0M14-28L-14 0" fill="#A3352F" stroke="#F6E3D2" strokeWidth="2.6" />
        <circle cy="-46" r="6" fill="#F6E3D2" />
      </g>
      <path d="M0 176Q120 146 360 168V240H0Z" fill={coat.base} />
      <g stroke="#F6E3D2" strokeWidth="5" strokeLinecap="round">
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
      <Canvas fill="#1B1238" />
      {[[30, 30, 3], [92, 60, 2], [128, 22, 2.6], [186, 14, 2], [210, 46, 2.4], [345, 70, 2.6], [58, 92, 2]].map(
        ([x, y, size]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
            <Sparkle fill="#FFE9B8" />
          </g>
        ),
      )}
      <g transform="translate(66 42)">
        <circle r="24" fill="#4F9BD9" />
        <path d="M-18-14Q-4-24 4-14Q0-4-10-2Q-14 6-20 2ZM4 4Q16-4 21 4Q16 18 6 18Q0 10 4 4Z" fill="#7CC07A" />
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
      {[[148, 178, "#8FE3DA"], [312, 190, "#F2A7D0"]].map(([x, y, crystal]) => (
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

export const stage: Backdrop = { Art: Stage, natural: "#B83A4B" };

/** Every place that has a drawing, by its word. */
export const backdrops: Record<string, Backdrop> = {
  granja: { Art: Farm, natural: "#7DB45A" },
  luna: { Art: Moon, natural: "#B9B4C4" },
  bosque: { Art: Forest, natural: "#4E8F5B" },
  cueva: { Art: Cave, natural: "#84718F" },
};
