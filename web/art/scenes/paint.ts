import { type Coat, coatFrom } from "../colour";

/** What each colour word looks like, so the picture always matches the sentence. */
export const paints: Record<string, string> = {
  rojo: "var(--ruby-dark)",
  azul: "var(--sapphire-bright)",
  verde: "var(--emerald-mid)",
  negro: "var(--slate-dark)",
  blanco: "var(--chalk)",
  amarillo: "var(--citrine-bright)",
  rosa: "var(--pink)",
  naranja: "var(--amber-mid)",
  gris: "var(--slate-mid)",
  morado: "var(--amethyst-dark)",
  marrón: "var(--wood-dark)",
};

/** The colour the sentence names, or the drawing's own. */
export const paint = (colour: string | undefined, natural: string): Coat =>
  coatFrom(colour ? paints[colour]! : natural);
