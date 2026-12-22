import { NightSky } from "../art/NightSky";
import ui from "../content/ui.en.json";
import "./ComingSoon.css";

/** Stands in at /play/ until the first playable slice replaces it. */
export function ComingSoon() {
  const text = ui.comingSoon;
  return (
    <>
      <NightSky />
      <main className="coming-soon">
        <h1>{text.title}</h1>
        <p className="tagline">{text.tagline}</p>
        <p>{text.status}</p>
        <a href="/">{text.exercisesLink}</a>
      </main>
    </>
  );
}
