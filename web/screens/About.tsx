import { ui } from "../content";
import { Sheet } from "./parts";
import "./About.css";

/** Why the sentences are strange, and who makes the game. */
export function About({ onClose }: { onClose: () => void }) {
  const text = ui.about;
  return (
    <Sheet title={text.title} onClose={onClose}>
      {() => (
        <div className="about">
          {text.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <h2>{text.developerTitle}</h2>
          <p>{text.developer}</p>
        </div>
      )}
    </Sheet>
  );
}
