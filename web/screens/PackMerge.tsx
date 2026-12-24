import { useEffect, useId, useRef } from "react";
import { Creature } from "../art/Creature";
import { Sparkle } from "../art/Sparkle";
import { packs, ui } from "../content";
import { miniPackIds, rejectedPackId } from "../engine/constants";
import type { Game } from "../engine/play";
import type { Pack } from "../engine/words";
import "./PackMerge.css";
import { Picture } from "./parts";

const PackTile = ({ pack, className }: { pack: Pack; className: string }) => (
  <div className={`card merge-pack ${className}`}>
    <Picture emoji={pack.emoji} />
    <b>{pack.title}</b>
  </div>
);

/**
 * The mini-packs that weren't chosen crash into each other and become Rejected Vocab. It only
 * shows what the purchase has already done, so nothing is lost if it's cut short.
 */
export function PackMerge({ chosen, game, onClose }: { chosen: string; game: Game; onClose: () => void }) {
  const text = ui.placeholder.rejectedPack;
  const dialog = useRef<HTMLDialogElement>(null);
  const lineId = useId();
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const [left, right] = miniPackIds.filter((id) => id !== chosen).map((id) => packs[id]!);
  const { species, look } = game.creature;

  return (
    <dialog ref={dialog} className="sheet confirm merge" aria-labelledby={lineId} onClose={onClose}>
      <div className="merge-stage">
        <PackTile pack={left!} className="merge-left" />
        <PackTile pack={right!} className="merge-right" />
        <svg className="merge-burst" viewBox="-60 -60 120 120" aria-hidden="true">
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 45}) translate(0 -42) scale(${i % 2 ? 5 : 8})`}>
              <Sparkle fill="var(--gold)" />
            </g>
          ))}
        </svg>
        <PackTile pack={packs[rejectedPackId(chosen)]!} className="merge-result" />
      </div>
      <div className="spoken merge-line">
        <Creature species={species} face="happy" look={look} />
        <p id={lineId}>{text.merged}</p>
      </div>
      <button className="gold-button merge-done" autoFocus onClick={() => dialog.current?.close()}>
        {ui.placeholder.tutorial.gotIt}
      </button>
    </dialog>
  );
}
