import { useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "../art/motion";
import "./reveal.css";

// Once a question is answered, its wrong options fade out and the right one slides to the top,
// followed by the player's own answer if that was a miss. The message then fits right below, so
// on a phone nobody has to scroll to it.

/** What became of an option: "gone" ones have faded out. Empty until there's an answer. */
export type Mark = "" | "right" | "wrong" | "gone";

export interface MarkedOption<T> {
  option: T;
  /** Its place while the question was open, which is also its key on the keyboard. */
  number: number;
  mark: Mark;
}

const places: Record<Mark, number> = { "": 0, right: 0, wrong: 1, gone: 2 };

/** The options in the order to show them. */
export function markOptions<T>(
  options: readonly T[],
  answer: T,
  choice: T | null,
  isSame: (a: T, b: T) => boolean = Object.is,
): MarkedOption<T>[] {
  const markOf = (option: T): Mark => {
    if (choice === null) return "";
    if (isSame(option, answer)) return "right";
    return isSame(option, choice) ? "wrong" : "gone";
  };
  return options
    .map((option, i) => ({ option, number: i + 1, mark: markOf(option) }))
    .sort((a, b) => places[a.mark] - places[b.mark]);
}

const slide = { duration: 350, easing: "cubic-bezier(0.3, 0, 0.2, 1)" };
const fade = { duration: 200, easing: "ease-out" };

/**
 * Animates the reveal and brings the message into view. Call `remember` just before showing the
 * answer, so the options can start from where they were.
 */
export function useReveal(isAnswered: boolean) {
  const options = useRef<HTMLDivElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const before = useRef(new Map<HTMLElement, { top: number; height: number }>());

  const optionElements = () => [...options.current!.children] as HTMLElement[];

  function remember() {
    before.current = new Map(
      optionElements().map((each) => [each, { top: each.offsetTop, height: each.offsetHeight }]),
    );
  }

  useLayoutEffect(() => {
    if (!isAnswered) return;
    const isStill = prefersReducedMotion();
    if (!isStill) {
      for (const element of optionElements()) {
        const old = before.current.get(element);
        if (!old) continue;
        if (element.classList.contains("gone")) {
          const place = { top: `${old.top}px`, height: `${old.height}px`, visibility: "visible" };
          element.animate([{ ...place, opacity: 1 }, { ...place, opacity: 0 }], fade);
        } else {
          const from = `translateY(${old.top - element.offsetTop}px)`;
          element.animate([{ transform: from }, { transform: "none" }], slide);
        }
      }
    }
    // Small screens and long sentences still need this. Browsers can drop a smooth scroll that
    // starts while the page is changing, so it waits for the options to settle.
    const timer = setTimeout(
      () => feedback.current?.scrollIntoView({ block: "nearest", behavior: isStill ? "auto" : "smooth" }),
      isStill ? 0 : slide.duration,
    );
    return () => clearTimeout(timer);
  }, [isAnswered]);

  return { options, feedback, remember };
}
