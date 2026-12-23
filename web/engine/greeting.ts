/**
 * The id of the Greetings word that fits the time of day, using only words the
 * player has met. Asleep: good night. 5 to 11: good morning. 17 to 23: good
 * evening. Otherwise, or if that word isn't met yet: hello.
 */
export function greetingId(
  hour: number,
  asleep: boolean,
  hasMet: (id: string) => boolean,
): string | undefined {
  const wanted = [
    asleep && "good_night",
    hour >= 5 && hour < 12 && "good_morning",
    hour >= 17 && "good_evening",
    "hello",
  ];
  return wanted.find((id): id is string => typeof id === "string" && hasMet(id));
}

/** "buenos días" becomes "¡Buenos días!" in Spanish and "Buenos días!" elsewhere. */
export function exclaim(text: string, language: string): string {
  const capped = text.charAt(0).toUpperCase() + text.slice(1);
  return `${language === "es" ? "¡" : ""}${capped}${/[!?]$/.test(capped) ? "" : "!"}`;
}
