import { useState } from "react";
import { Creature } from "../art/Creature";
import { SceneArt } from "../art/scenes/SceneArt";
import { creatures, fill, fillFor, speciesIds, ui } from "../content";
import { friendPrice, nameMaxLength } from "../engine/constants";
import { sleepWindows, type Species } from "../engine/mood";
import type { ScenePicture } from "../engine/expedition";
import type { Pronouns } from "../engine/pronouns";
import { PronounPicker } from "./parts";
import { Scene } from "./Scene";
import "./Welcome.css";

const findMangoUrl = "https://www.mangolanguages.com/find-mango";

/** The same strange sight that names the page on strange sentences. */
const mummyAtPiano: ScenePicture = { who: [{ id: "momia" }], verb: "tocar", what: { id: "piano" } };

type OnAdopt = (species: Species, name: string, pronouns: Pronouns) => void;

interface Adopted {
  species: Species;
  name: string;
  pronouns: Pronouns;
}

/** First run: hello, why this isn't a usual course, adopt a creature, then hear what it needs. That leads to the first feeding. */
export function Welcome({ onAdopt }: { onAdopt: OnAdopt }) {
  const [hasBegun, setHasBegun] = useState(false);
  const [knowsWhy, setKnowsWhy] = useState(false);
  const [adopted, setAdopted] = useState<Adopted | null>(null);
  if (!hasBegun) return <Hello onBegin={() => setHasBegun(true)} />;
  if (!knowsWhy) return <Difference onNext={() => setKnowsWhy(true)} />;
  if (!adopted) {
    return (
      <Adoption
        onAdopt={(species, name, pronouns) => setAdopted({ species, name, pronouns })}
      />
    );
  }
  const { species, name, pronouns } = adopted;
  return <Story creature={adopted} onFeed={() => onAdopt(species, name, pronouns)} />;
}

function Story({ creature, onFeed }: { creature: Adopted; onFeed: () => void }) {
  const text = ui.placeholder.story;
  const [now] = useState(Date.now);
  return (
    <main className="page story">
      <Scene species={creature.species} at={now} face="hungry" label={creature.name} />
      <h1>{fillFor(creature, text.title)}</h1>
      <p>{fillFor(creature, text.body)}</p>
      <p>{fillFor(creature, text.goal)}</p>
      <button className="gold-button" autoFocus onClick={onFeed}>
        {fillFor(creature, ui.home.feed)}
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

/** What Glossolalia is for, and where to learn the rest. */
function Difference({ onNext }: { onNext: () => void }) {
  const text = ui.placeholder.difference;
  return (
    <main className="page message difference">
      <div className="difference-scene">
        <SceneArt picture={mummyAtPiano} />
      </div>
      <h1>{text.title}</h1>
      {text.paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <p>
        {text.elsewhere}{" "}
        <a href={findMangoUrl} target="_blank" rel="noreferrer">
          {text.link}
        </a>
      </p>
      <button className="gold-button" onClick={onNext}>
        {text.go}
      </button>
    </main>
  );
}

function Adoption({ onAdopt }: { onAdopt: OnAdopt }) {
  const text = ui.welcome;
  const [species, setSpecies] = useState<Species>("hyrax");
  const [typed, setTyped] = useState("");
  const [pronouns, setPronouns] = useState<Pronouns>("they");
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
          onAdopt(species, name, pronouns);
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
          <p>{fillFor({ name, pronouns }, text.commit, { coins: friendPrice })}</p>
          <label>
            <span>{fill(text.nameLabel, { creature: displayName })}</span>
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
          <PronounPicker
            label={fillFor({ name, pronouns }, ui.placeholder.pronounsOf)}
            value={pronouns}
            onChange={setPronouns}
          />
          <button className="gold-button">{fillFor({ name, pronouns }, text.adopt)}</button>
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
