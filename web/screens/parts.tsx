import { pictureFor } from "../content";
import type { Mood } from "../engine/mood";

export function Picture({ emoji, label = "" }: { emoji: string; label?: string }) {
  return <img className="picture" src={pictureFor(emoji)} alt={label} draggable={false} />;
}

export function SatiationBar({ value, mood, label }: { value: number; mood: Mood; label: string }) {
  return (
    <div
      className={`satiation-bar satiation-${mood}`}
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(value)}
    >
      <div style={{ width: `${value}%` }} />
    </div>
  );
}
