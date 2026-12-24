import { Sparkle } from "./Sparkle";

export function CoinIcon() {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="10" fill="var(--spell)" />
      <circle cx="10" cy="10" r="7.6" fill="none" stroke="var(--spell-edge)" strokeWidth="1.5" />
      <g transform="translate(10 10) scale(3.5 4.5)" opacity="0.7">
        <Sparkle fill="var(--on-spell)" />
      </g>
    </svg>
  );
}

export function FlameIcon({ lit }: { lit: boolean }) {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="M11 1C11.5 5 16.5 7 16.5 12.5A6.5 6.5 0 0 1 3.5 12.5C3.5 9.5 5 8 6 6.5C6.5 8 7 8.5 8 9C8 6 8.5 3 11 1Z"
        fill={lit ? "var(--amber-mid)" : "var(--ink-soft)"}
      />
    </svg>
  );
}

export function GearIcon() {
  return (
    <svg className="icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true">
      <circle cx="10" cy="10" r="5" strokeWidth="2.5" />
      <circle cx="10" cy="10" r="7.6" strokeWidth="2.8" strokeDasharray="3 2.969" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 4L16 16M16 4L4 16" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

export function MarkIcon({ correct }: { correct: boolean }) {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="10" fill={correct ? "var(--right)" : "var(--wrong)"} />
      <path
        d={correct ? "M5.5 10.5L8.7 13.5L14.5 7" : "M6.5 6.5L13.5 13.5M13.5 6.5L6.5 13.5"}
        fill="none"
        stroke="var(--night-deep)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SwapIcon() {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="M3 7H17M13 3L17 7M17 13H3M7 17L3 13"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PlusIcon() {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M10 3V17M3 10H17" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

export function ForwardIcon() {
  return (
    <svg className="icon forward" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M7.5 4L13.5 10L7.5 16"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BackIcon() {
  return (
    <svg className="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M12.5 4L6.5 10L12.5 16"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** One of an expedition's strikes: an empty ring until it's used. */
export function StrikeIcon({ used }: { used: boolean }) {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true">
      <circle
        cx="10"
        cy="10"
        r="8.8"
        fill={used ? "var(--wrong)" : "none"}
        stroke={used ? "var(--wrong)" : "var(--ink-soft)"}
        strokeWidth="2"
      />
      {used && (
        <path
          d="M6.5 6.5L13.5 13.5M13.5 6.5L6.5 13.5"
          stroke="var(--night-deep)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
