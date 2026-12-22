import { today } from "../engine/streak";

/** Hands the player a save as a file. */
export function downloadSave(save: unknown): void {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(save, null, 2)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `glossolalia-${today(Date.now())}.json`;
  link.click();
  // Safari still needs the address for a moment after the click.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
