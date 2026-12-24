import { useState, type FormEvent, type ReactNode } from "react";
import "./PasswordGate.css";

/** Anyone can read this in the repo. It only keeps casual visitors out while the game is being built. */
const password = "bransballenas80000";

/**
 * Temporary: asks for the password each time the site is opened or reloaded. Nothing is saved.
 * To remove it, take it out of main.tsx and delete this file, its CSS and
 * tests/site/password.spec.ts. The README at the repo root also mentions the password.
 *
 * Browsers run by automated tests skip it, so the other tests don't need to know about it.
 */
export function PasswordGate({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(navigator.webdriver === true);
  const [entry, setEntry] = useState("");
  const [isWrong, setIsWrong] = useState(false);

  if (isOpen) return children;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (entry.trim().toLowerCase() === password) setIsOpen(true);
    else setIsWrong(true);
  }

  return (
    <main className="page message">
      <h1>Present the sacred incantation to enter the land of Polyglossia</h1>
      <form className="password-gate" onSubmit={submit}>
        <label htmlFor="password" className="visually-hidden">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          autoFocus
          aria-invalid={isWrong}
          aria-describedby="password-problem"
          value={entry}
          onChange={(event) => {
            setEntry(event.target.value);
            setIsWrong(false);
          }}
        />
        <p id="password-problem" className="danger" role="alert">
          {isWrong && "That’s not the incantation."}
        </p>
        <button className="gold-button">Enter</button>
      </form>
    </main>
  );
}
