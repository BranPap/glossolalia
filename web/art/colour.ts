// Colours are CSS, such as "var(--ruby-dark)". They're all defined in gems.css.

/** Moves a colour toward another by `amount`, from 0 to 1. */
export const mix = (colour: string, toward: string, amount: number): string =>
  `color-mix(in srgb, ${toward} ${Math.round(amount * 100)}%, ${colour})`;

export const shade = "var(--amethyst-deep)";
export const white = "white";
export const ink = "var(--ink-black)";

export const coatFrom = (base: string) => ({
  base,
  soft: mix(base, white, 0.1),
  light: mix(base, white, 0.25),
  lighter: mix(base, white, 0.48),
  dark: mix(base, shade, 0.28),
  darker: mix(base, shade, 0.5),
});
export type Coat = ReturnType<typeof coatFrom>;
