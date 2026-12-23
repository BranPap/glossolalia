import { type ReactNode, useEffect, useId, useRef } from "react";
import { CoinIcon } from "../art/icons";
import { fill, pictureFor, pronouns, ui } from "../content";
import type { Mood, Species } from "../engine/mood";
import { type Pronouns, pronounSets } from "../engine/pronouns";
import "./parts.css";

export function Picture({ emoji, label = "" }: { emoji: string; label?: string }) {
  return <img className="picture" src={pictureFor(emoji)} alt={label} draggable={false} />;
}

export function CoinBadge({ coins }: { coins: number }) {
  return (
    <span className="badge" role="img" aria-label={fill(ui.shop.coins, { coins })}>
      <CoinIcon />
      {coins}
    </span>
  );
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

interface PronounPickerProps {
  label: string;
  value: Pronouns;
  onChange: (value: Pronouns) => void;
}

export function PronounPicker({ label, value, onChange }: PronounPickerProps) {
  const group = useId();
  return (
    <fieldset className="pronouns">
      <legend>{label}</legend>
      {pronounSets.map((id) => (
        <label key={id}>
          <input
            type="radio"
            name={group}
            className="visually-hidden"
            checked={id === value}
            onChange={() => onChange(id)}
          />
          <span>{pronouns[id].label}</span>
        </label>
      ))}
    </fieldset>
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
  const titleId = useId();
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby={titleId}
      // React also passes on the close of a sheet opened from inside this one.
      onClose={({ target, currentTarget }) => {
        if (target === currentTarget) onClose();
      }}
    >
      <header>
        <h1 id={titleId}>{title}</h1>
        <button className="done" onClick={close}>
          {ui.settings.done}
        </button>
      </header>
      {children(close)}
    </dialog>
  );
}

interface ConfirmProps {
  title: string;
  details: string;
  /** Anything to choose before answering. */
  children?: ReactNode;
  confirm: string;
  cancel: string;
  onConfirm: () => void;
  onClose: () => void;
}

/** A short question over the page. */
export function Confirm({
  title,
  details,
  children,
  confirm,
  cancel,
  onConfirm,
  onClose,
}: ConfirmProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const close = () => dialog.current?.close();

  return (
    <dialog ref={dialog} className="sheet confirm" aria-labelledby={titleId} onClose={onClose}>
      <h1 id={titleId}>{title}</h1>
      <p>{details}</p>
      {children}
      <button
        className="gold-button"
        onClick={() => {
          close();
          onConfirm();
        }}
      >
        {confirm}
      </button>
      <button className="quiet-button" onClick={close}>
        {cancel}
      </button>
    </dialog>
  );
}
