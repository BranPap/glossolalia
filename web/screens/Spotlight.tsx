import { type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ui } from "../content";
import "./Spotlight.css";

/** Elements a spotlight can point at carry this name in `data-spotlight`. */
export type SpotlightTarget = "feed" | "expedition" | "shop" | "packs" | "parchment" | ShopTarget;
export type ShopTarget = "packsTab" | "miniPacks" | "dressUpTab" | "gCap";

interface SpotlightProps {
  target: SpotlightTarget;
  title: string;
  /** Who is talking: the Tutor Daemon that is out. */
  speaker: ReactNode;
  children: ReactNode;
  /** Left out when the only way on is to use what's lit up. */
  onGotIt?: () => void;
  /** The button's label, if it isn't "Got it". */
  action?: string;
  /** More than a line or two, so the card is wider. */
  isLong?: boolean;
}

const margin = 8;
const gap = 14;

/**
 * Dims the page except for one thing, with a card beside it. The thing itself
 * can still be used; the rest of the page can't be clicked.
 */
export function Spotlight({ target, title, speaker, children, onGotIt, action, isLong }: SpotlightProps) {
  const [hole, setHole] = useState<DOMRect | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const bodyId = useId();

  useLayoutEffect(() => {
    const element = document.querySelector(`[data-spotlight="${target}"]`)!;
    element.scrollIntoView({ block: "nearest" });
    const measure = () => {
      const { x, y, width, height } = element.getBoundingClientRect();
      setHole(new DOMRect(x - margin, y - margin, width + 2 * margin, height + 2 * margin));
    };
    measure();
    // The page's own size changes when fonts load or a line wraps.
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(document.body);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
  }, [target]);

  const isPlaced = hole !== null;
  useEffect(() => {
    if (isPlaced) card.current?.focus({ preventScroll: true });
  }, [isPlaced]);

  if (!hole) return null;
  const { clientWidth: width, clientHeight: height } = document.documentElement;
  const goesBelow = height - hole.bottom >= hole.top;
  const radius = Math.min(22, hole.height / 2);
  const corner = (x: number, y: number) => `a${radius} ${radius} 0 0 1 ${x * radius} ${y * radius}`;
  const outline =
    `M0 0H${width}V${height}H0ZM${hole.x + radius} ${hole.y}` +
    `h${hole.width - 2 * radius}${corner(1, 1)}v${hole.height - 2 * radius}${corner(-1, 1)}` +
    `h${2 * radius - hole.width}${corner(-1, -1)}v${2 * radius - hole.height}${corner(1, -1)}Z`;

  return (
    <>
      <div className="spotlight-dim" style={{ clipPath: `path(evenodd, "${outline}")` }} />
      <div
        className="spotlight-edge"
        style={{
          left: hole.x,
          top: hole.y,
          width: hole.width,
          height: hole.height,
          borderRadius: radius,
        }}
      />
      <div
        ref={card}
        className={`card spotlight-card ${isLong ? "is-long" : ""}`}
        role="dialog"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        tabIndex={-1}
        style={{
          // Centred on the hole, as far as the edges of the page allow.
          left: `clamp(1rem, ${hole.x + hole.width / 2}px - var(--width) / 2, ${width}px - 1rem - var(--width))`,
          ...(goesBelow
            ? { top: hole.bottom + gap, maxHeight: height - hole.bottom - 2 * gap }
            : { bottom: height - hole.top + gap, maxHeight: hole.top - 2 * gap }),
        }}
        onKeyDown={(event) => event.key === "Escape" && onGotIt?.()}
      >
        <div className="spoken">
          {speaker}
          <div>
            <h2 id={titleId}>{title}</h2>
            <p id={bodyId}>{children}</p>
          </div>
        </div>
        {onGotIt && (
          <button className="gold-button" onClick={onGotIt}>
            {action ?? ui.placeholder.tutorial.gotIt}
          </button>
        )}
      </div>
    </>
  );
}
