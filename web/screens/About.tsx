import { ui } from "../content";
import { Sheet } from "./parts";
import "./About.css";

/** Words between asterisks are emphasized: "designed to *feel* random". */
const withEmphasis = (text: string) =>
  text.split("*").map((part, i) => (i % 2 === 1 ? <em key={i}>{part}</em> : part));

/** Why the sentences are strange, and who makes the game. */
export function About({ onClose }: { onClose: () => void }) {
  const text = ui.about;
  return (
    <Sheet title={text.title} onClose={onClose}>
      {() => (
        <div className="about">
          {text.paragraphs.map((paragraph) => (
            <p key={paragraph}>{withEmphasis(paragraph)}</p>
          ))}
          <h2>{text.developerTitle}</h2>
          <p>{text.developer}</p>
        </div>
      )}
    </Sheet>
  );
}
