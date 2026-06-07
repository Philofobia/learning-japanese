import * as React from "react";

import { HomeScreen } from "@/features/home/HomeScreen";
import { MemoryGame } from "@/features/games/memory/MemoryGame";
import { TypingGame } from "@/features/games/typing/TypingGame";
import { KanjiGame } from "@/features/games/kanji/KanjiGame";
import type { GameId } from "@/games/registry";

type Route = { name: "home" } | { name: "game"; game: GameId };

function App() {
  const [route, setRoute] = React.useState<Route>({ name: "home" });

  const goHome = () => setRoute({ name: "home" });

  if (route.name === "game" && route.game === "memory") {
    return <MemoryGame onExit={goHome} />;
  }

  if (route.name === "game" && route.game === "typing") {
    return <TypingGame onExit={goHome} />;
  }

  if (route.name === "game" && route.game === "kanji") {
    return <KanjiGame onExit={goHome} />;
  }

  return <HomeScreen onLaunch={(game) => setRoute({ name: "game", game })} />;
}

export default App;
