import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { paints } from "../art/scenes/paint";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const gems = new Map(
  [...read("gems.css").matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map(([, name, hex]) => [name!, hex!]),
);
const hexes = (text: string) => (text.match(/#[0-9a-f]{3,8}\b/gi) ?? []).map((hex) => hex.toLowerCase());

const code = ["art", "art/scenes", "screens"].flatMap((folder) =>
  readdirSync(new URL(`../${folder}`, import.meta.url))
    .filter((name) => /\.(css|tsx?)$/.test(name))
    .map((name) => `${folder}/${name}`),
);

test("the game's colors all come from gems.css", () => {
  for (const path of [...code, "theme.css"]) expect(hexes(read(path)), path).toEqual([]);
});

test("every color that's used is defined", () => {
  const styles = [...code, "theme.css", "gems.css"].map(read);
  const defined = new Set(styles.flatMap((text) => [...text.matchAll(/(--[\w-]+):/g)].map(([, name]) => name)));
  for (const text of styles) {
    for (const [, name] of text.matchAll(/var\((--[\w-]+)\)/g)) expect(defined).toContain(name);
  }
});

test("files that can't read gems.css still use its colors", () => {
  for (const path of ["index.html", "public/credits.html", "public/favicon.svg"]) {
    for (const hex of hexes(read(path))) expect([...gems.values()], path).toContain(hex);
  }
});

test("the color squares match what the words look like in scenes", () => {
  const squares = { rojo: "1f7e5", azul: "1f7e6", amarillo: "1f7e8", verde: "1f7e9",
    blanco: "2b1c", negro: "2b1b", naranja: "1f7e7", morado: "1f7ea", marrón: "1f7eb" };
  for (const [word, file] of Object.entries(squares)) {
    const gem = paints[word]!.match(/--([\w-]+)/)![1]!;
    expect(hexes(read(`content/emoji/${file}.svg`)), word).toContain(gems.get(gem));
  }
});
