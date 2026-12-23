import { type Coat, coatFrom } from "../colour";

/** What each colour word looks like, so the picture always matches the sentence. */
export const paints: Record<string, string> = {
  rojo: "#D9534A",
  azul: "#4F86E0",
  verde: "#5FA85A",
  negro: "#40384C",
  blanco: "#F4EFE6",
  amarillo: "#F0C245",
  rosa: "#EE93B5",
  naranja: "#EE8B3C",
  gris: "#9A97A3",
};

/** The colour the sentence names, or the drawing's own. */
export const paint = (colour: string | undefined, natural: string): Coat =>
  coatFrom(colour ? paints[colour]! : natural);
