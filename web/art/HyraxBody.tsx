import { type Coat, ink } from "./colour";

export function HyraxBody({ coat }: { coat: Coat }) {
  return (
    <>
      <ellipse cx="100" cy="160" rx="68" ry="7.5" fill="var(--night-deep)" opacity="0.45" />
      <ellipse cx="100" cy="119" rx="70" ry="42" fill={coat.base} />
      <ellipse cx="100" cy="131" rx="40" ry="26" fill={coat.lighter} />
      {[72, 128].map((x) => (
        <ellipse key={x} cx={x} cy="156" rx="13" ry="6.5" fill={coat.darker} />
      ))}
      {[67, 133].map((x) => (
        <g key={x}>
          <circle cx={x} cy="53" r="9.5" fill={coat.dark} />
          <circle cx={x} cy="54" r="4.6" fill="var(--pink)" />
        </g>
      ))}
      <ellipse cx="100" cy="81" rx="46" ry="39" fill={coat.soft} />
      {[80, 120].map((x) => (
        <ellipse key={x} cx={x} cy="64" rx="8" ry="3.6" fill={coat.lighter} />
      ))}
      <ellipse cx="100" cy="96" rx="22" ry="15" fill={coat.light} />
      <ellipse cx="100" cy="89" rx="7" ry="4.8" fill={ink} />
      <ellipse cx="97.5" cy="87.6" rx="2" ry="1.2" fill="white" opacity="0.45" />
    </>
  );
}
