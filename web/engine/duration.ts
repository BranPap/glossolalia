import { MINUTE } from "./constants";

/** "4h 48m", "2h" or "35m", rounded up to the next minute. */
export function hoursAndMinutes(milliseconds: number): string {
  const minutes = Math.ceil(milliseconds / MINUTE);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}
