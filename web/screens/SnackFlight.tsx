import { useEffect, useEffectEvent, useRef } from "react";
import { Snack } from "../art/Snack";
import { snackFlightDuration } from "../engine/constants";
import type { Species } from "../engine/mood";

export interface Flight {
  from: DOMRect;
  to: DOMRect;
}

const size = 30;
const steps = 24;

interface SnackFlightProps extends Flight {
  species: Species;
  onLanded: () => void;
}

/** A snack arcing from the chosen answer to the creature. */
export function SnackFlight({ species, from, to, onLanded }: SnackFlightProps) {
  const snack = useRef<HTMLDivElement>(null);
  const landed = useEffectEvent(onLanded);

  useEffect(() => {
    const start = { x: from.x + from.width / 2, y: from.y + from.height / 2 };
    const end = { x: to.x + to.width / 2, y: to.y + to.height / 2 };
    const bend = { x: (start.x + end.x) / 2, y: Math.min(start.y, end.y) - 90 };
    const along = (t: number, axis: "x" | "y") =>
      (1 - t) ** 2 * start[axis] + 2 * (1 - t) * t * bend[axis] + t ** 2 * end[axis] - size / 2;

    const frames = Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps;
      return {
        transform: `translate(${along(t, "x")}px, ${along(t, "y")}px) scale(${1 - 0.45 * t}) rotate(${220 * t}deg)`,
      };
    });
    const animation = snack.current!.animate(frames, {
      duration: snackFlightDuration,
      easing: "ease-in-out",
      fill: "both",
    });
    animation.onfinish = () => landed();
    return () => animation.cancel();
  }, [from, to]);

  return (
    <div className="snack-flight" ref={snack}>
      <Snack species={species} size={size} />
    </div>
  );
}
