import { type ReactNode, useEffect, useRef } from "react";
import { pictureFor, ui } from "../content";
import type { Mood, Species } from "../engine/mood";

export function Picture({ emoji, label = "" }: { emoji: string; label?: string }) {
  return <img className="picture" src={pictureFor(emoji)} alt={label} draggable={false} />;
}

interface SatiationBarProps {
  species: Species;
  value: number;
  mood: Mood;
  label: string;
}

export function SatiationBar({ species, value, mood, label }: SatiationBarProps) {
  return (
    <div
      className={`satiation-bar satiation-${species} satiation-${mood}`}
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(value)}
    >
      <div style={{ width: `${value}%` }} />
    </div>
  );
}

interface SheetProps {
  title: string;
  onClose: () => void;
  /** Given a function that closes the sheet. */
  children: (close: () => void) => ReactNode;
}

/** A panel over the page, with a Done button. */
export function Sheet({ title, onClose, children }: SheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const close = () => dialog.current?.close();

  return (
    <dialog ref={dialog} className="sheet" aria-labelledby="sheet-title" onClose={onClose}>
      <header>
        <h1 id="sheet-title">{title}</h1>
        <button className="done" onClick={close}>
          {ui.settings.done}
        </button>
      </header>
      {children(close)}
    </dialog>
  );
}
