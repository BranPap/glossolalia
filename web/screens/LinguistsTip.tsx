import { useEffect, useId, useRef } from "react";
import { tips, ui } from "../content";

/** Text with *these words* in italics. */
const withItalics = (text: string) =>
  text.split("*").map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));

/** Something worth knowing about a word, shown when the player first meets it. */
export function LinguistsTip({ wordId, onClose }: { wordId: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog ref={dialog} className="sheet confirm" aria-labelledby={titleId} onClose={onClose}>
      <h1 id={titleId}>{ui.round.tipTitle}</h1>
      <p>{withItalics(tips[wordId]!)}</p>
      <button className="gold-button" autoFocus onClick={() => dialog.current?.close()}>
        {ui.round.gotIt}
      </button>
    </dialog>
  );
}
