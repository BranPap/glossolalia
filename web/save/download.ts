import { today } from "../engine/streak";
import { toHistoryFile } from "./history";
import { loadHistory } from "./storage";

/** Hands the player a save as a file, with their learning history. */
export async function downloadSave(save: unknown): Promise<void> {
  // If storage is blocked, no history was kept.
  const history = await loadHistory().catch(() => ({ answers: [], sentences: [] }));
  const copy = { ...(save as object), history: toHistoryFile(history) };
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(copy)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `glossolalia-${today(Date.now())}.json`;
  link.click();
  // Safari still needs the address for a moment after the click.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
