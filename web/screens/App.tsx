import { useState } from "react";
import { NightSky } from "../art/NightSky";
import { newGame } from "../engine/play";
import { useGame } from "../save/useGame";
import { ExpeditionScreen } from "./ExpeditionScreen";
import { Home } from "./Home";
import { Parchment } from "./Parchment";
import { RoundScreen } from "./RoundScreen";
import { Shop, type ShopTab } from "./Shop";
import { UnreadableSave } from "./UnreadableSave";
import { Welcome } from "./Welcome";

type Screen =
  | { name: "home" }
  | { name: "round" }
  | { name: "expedition" }
  | { name: "parchment" }
  | { name: "shop"; tab: ShopTab };

export function App() {
  const { loaded, change, loadCopy, startOver } = useGame();
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const goHome = () => setScreen({ name: "home" });

  function currentScreen() {
    switch (loaded.status) {
      case "loading":
        return null;
      case "unreadable":
        return <UnreadableSave raw={loaded.raw} onStartOver={startOver} />;
      case "new":
        return (
          <Welcome
            onAdopt={(species, name, pronouns) => {
              change(newGame(species, name, Date.now(), pronouns));
              setScreen({ name: "round" });
            }}
          />
        );
    }
    const { game, isSaving } = loaded;
    switch (screen.name) {
      case "round":
        return <RoundScreen game={game} onChange={change} onDone={goHome} />;
      case "expedition":
        return <ExpeditionScreen game={game} onChange={change} onDone={goHome} />;
      case "parchment":
        return <Parchment game={game} onChange={change} onDone={goHome} />;
      case "shop":
        return <Shop game={game} startTab={screen.tab} onChange={change} onDone={goHome} />;
      case "home":
        return (
          <Home
            game={game}
            isSaving={isSaving}
            onChange={change}
            onFeed={() => setScreen({ name: "round" })}
            onExpedition={() => setScreen({ name: "expedition" })}
            onParchment={() => setScreen({ name: "parchment" })}
            onShop={(tab) => setScreen({ name: "shop", tab })}
            onLoadCopy={(copy, history) => loadCopy(copy, history, game)}
            onStartOver={startOver}
          />
        );
    }
  }

  return (
    <>
      <NightSky />
      {currentScreen()}
    </>
  );
}
