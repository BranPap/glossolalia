import { useState } from "react";
import { Creature } from "../art/Creature";
import { creatures, fill, speciesIds, ui } from "../content";
import { friendPrice, nameMaxLength } from "../engine/constants";
import { sleepWindows, type Species } from "../engine/mood";
import { Scene } from "./Scene";
import "./Welcome.css";

/** First run: hello, adopt a creature, then hear what it needs. That leads to the first feeding. */
export function Welcome({ onAdopt }: { onAdopt: (species: Species, name: string) => void }) {
  const [hasBegun, setHasBegun] = useState(false);
  const [adopted, setAdopted] = useState<{ species: Species; name: string } | null>(null);
  if (!hasBegun) return <Hello onBegin={() => setHasBegun(true)} />;
  if (!adopted) return <Adoption onAdopt={(species, name) => setAdopted({ species, name })} />;
  const { species, name } = adopted;
  return <Story species={species} name={name} onFeed={() => onAdopt(species, name)} />;
}

function Story({
  species,
  name,
  onFeed,
}: {
  species: Species;
  name: string;
  onFeed: () => void;
}) {
  const text = ui.placeholder.story;
  const [now] = useState(Date.now);
  return (
    <main className="page story">
      <Scene species={species} at={now} face="hungry" label={name} />
      <h1>{fill(text.title, { name })}</h1>
      <p>{fill(text.body, { name })}</p>
      <p>{fill(text.goal, { name })}</p>
      <button className="gold-button" autoFocus onClick={onFeed}>
        {fill(ui.home.feed, { name })}
      </button>
    </main>
  );
}

function Hello({ onBegin }: { onBegin: () => void }) {
  const text = ui.welcome;
  const { title, tagline } = ui.app;
  return (
    <main className="page message hello">
      <div className="hello-creatures">
        {speciesIds.map((species) => (
          <Creature key={species} species={species} face="happy" />
        ))}
      </div>
      <h1>
        <small>{text.welcomeTo}</small> {title}!
      </h1>
      {/* The tagline writes itself like a spell. Each word stays in one piece when it wraps. */}
      <p className="spell" role="img" aria-label={tagline}>
        {tagline.split(" ").map((word, i, words) => {
          const start = words.slice(0, i).join(" ").length + (i > 0 ? 1 : 0);
          return (
            <span key={word}>
              {[...word].map((letter, j) => (
                <i key={j} style={{ animationDelay: `${0.8 + (start + j) * 0.075}s` }}>
                  {letter}
                </i>
              ))}{" "}
            </span>
          );
        })}
      </p>
      <button className="gold-button begin" onClick={onBegin}>
        {text.begin}
      </button>
    </main>
  );
}

function Adoption({ onAdopt }: { onAdopt: (species: Species, name: string) => void }) {
  const text = ui.welcome;
  const [species, setSpecies] = useState<Species>("hyrax");
  const [typed, setTyped] = useState("");
  // Portraits always show the creatures' homes at midday.
  const [noon] = useState(() => new Date().setHours(12, 0, 0, 0));

  const { defaultName, displayName, blurb, habitat, snack } = creatures[species];
  const name = typed.trim() || defaultName;
  return (
    <main className="page adoption">
      <header>
        <h1>{text.choose}</h1>
        <p className="detail">{ui.placeholder.learnSpanish}</p>
      </header>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          onAdopt(species, name);
        }}
      >
        <fieldset className="portraits">
          <legend className="visually-hidden">{text.choose}</legend>
          {speciesIds.map((id) => (
            <label key={id}>
              <input
                type="radio"
                name="species"
                className="visually-hidden"
                checked={id === species}
                onChange={() => setSpecies(id)}
              />
              <Scene species={id} at={noon} face="happy" />
              <b>{creatures[id].displayName}</b>
            </label>
          ))}
        </fieldset>

        <div className="creature-facts">
          <p>{blurb}</p>
          <ul>
            <li>{habitat}</li>
            <li>{fill(text.eats, { snacks: snack.many })}</li>
            <li>{sleepSummary(species)}</li>
          </ul>
        </div>

        <div className="card name-card">
          <p>{fill(text.commit, { name, coins: friendPrice })}</p>
          <label>
            <span>{fill(text.nameLabel, { creature: displayName.toLowerCase() })}</span>
            <input
              value={typed}
              placeholder={defaultName}
              maxLength={nameMaxLength}
              autoComplete="off"
              autoCapitalize="words"
              spellCheck={false}
              enterKeyHint="done"
              onChange={({ target }) => setTyped(target.value)}
            />
          </label>
          <button className="gold-button">{fill(text.adopt, { name })}</button>
        </div>
      </form>
    </main>
  );
}

/** "Sleeps 9 PM – 6 AM · awake by day", in the device's 12- or 24-hour style. */
export function sleepSummary(species: Species): string {
  const { start, end } = sleepWindows[species];
  const hour = (hours: number) =>
    new Date(2000, 0, 1, hours).toLocaleTimeString([], { hour: "numeric" });
  return fill(ui.welcome.sleeps, {
    hours: `${hour(start)} – ${hour(end)}`,
    note: creatures[species].sleepNote,
  });
}
