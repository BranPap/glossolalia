type RGB = readonly [number, number, number];

const parse = (hex: string): RGB => {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

/** Moves a "#RRGGBB" colour toward another by `amount`, from 0 to 1. */
export function mix(hex: string, toward: string, amount: number): string {
  const to = parse(toward);
  return `rgb(${parse(hex)
    .map((channel, i) => Math.round(channel + (to[i]! - channel) * amount))
    .join(" ")})`;
}

export const plum = "#2D0A51";
export const white = "#FFFFFF";
export const ink = "#2B1530";

export const coatFrom = (base: string) => ({
  base,
  soft: mix(base, white, 0.1),
  light: mix(base, white, 0.25),
  lighter: mix(base, white, 0.48),
  dark: mix(base, plum, 0.28),
  darker: mix(base, plum, 0.5),
});
export type Coat = ReturnType<typeof coatFrom>;
