import { useState } from "react";
import { BackIcon } from "../art/icons";
import { fill, languages, lexicon, sentences, ui } from "../content";
import type { Game } from "../engine/play";
import { searchSentences } from "../engine/scry";
import "./Scry.css";

const text = ui.placeholder.scry;

interface ScryProps {
  language: Game["language"];
  onDone: () => void;
}

/** Every sentence in the game, with a search. Opened from the Parchment. */
export function Scry({ language, onDone }: ScryProps) {
  const [search, setSearch] = useState("");
  const found = searchSentences(sentences, lexicon, search);

  return (
    <main className="page parchment">
      <header>
        <button className="round-button" aria-label={text.back} onClick={onDone}>
          <BackIcon />
        </button>
        <h1>{text.title}</h1>
      </header>

      <div className="card scry-search">
        <label>
          {fill(text.search, { language: languages[language].name })}
          <input
            type="search"
            value={search}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            onChange={({ target }) => setSearch(target.value)}
          />
        </label>
        <p role="status">
          {found.length === 0
            ? text.none
            : fill(text.count, { found: found.length, total: sentences.length })}
        </p>
      </div>

      {found.length > 0 && (
        <ul className="scroll scry-list">
          {found.map(({ id, sentence, english }) => (
            <li key={id} className="scroll-names">
              <b lang={languages[language].tag}>{sentence}</b>
              <span>{english}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
