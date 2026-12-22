import { creatures, ui } from "../content";
import { type Game, newGame } from "../engine/play";
import { downloadSave } from "../save/download";

interface UnreadableSaveProps {
  raw: unknown;
  onStartOver: (game: Game) => void;
}

/** Shown instead of overwriting a save this version can't use. */
export function UnreadableSave({ raw, onStartOver }: UnreadableSaveProps) {
  const text = ui.placeholder;
  return (
    <main className="page message">
      <h1>{text.unreadableTitle}</h1>
      <p>{text.unreadable}</p>
      <button className="gold-button" onClick={() => location.reload()}>
        {text.reload}
      </button>
      <button className="quiet-button" onClick={() => downloadSave(raw)}>
        {text.saveCopy}
      </button>
      <button
        className="quiet-button danger"
        onClick={() => onStartOver(newGame(creatures.hyrax.defaultName, Date.now()))}
      >
        {ui.settings.startOver}
      </button>
    </main>
  );
}
