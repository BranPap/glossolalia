import { useState } from "react";
import { NightSky } from "../art/NightSky";
import { useGame } from "../save/useGame";
import { Home } from "./Home";
import { RoundScreen } from "./RoundScreen";
import { UnreadableSave } from "./UnreadableSave";

export function App() {
  const { loaded, change } = useGame();
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <>
      <NightSky />
      {loaded.status === "unreadable" && <UnreadableSave raw={loaded.raw} onStartOver={change} />}
      {loaded.status === "ready" &&
        (isPlaying ? (
          <RoundScreen game={loaded.game} onChange={change} onDone={() => setIsPlaying(false)} />
        ) : (
          <Home
            game={loaded.game}
            isSaving={loaded.isSaving}
            onChange={change}
            onFeed={() => setIsPlaying(true)}
          />
        ))}
    </>
  );
}
