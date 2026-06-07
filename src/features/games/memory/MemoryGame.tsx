import * as React from "react";

import { MemoryBoard } from "./MemoryBoard";
import { MemorySettingsScreen } from "./MemorySettings";
import type { MemorySettings } from "./types";

interface MemoryGameProps {
  /** Leave the game and return to the home screen. */
  onExit: () => void;
}

/**
 * Memory game entry point. Walks the player through settings → board, and
 * lets them jump back to settings or out to the home screen.
 */
export function MemoryGame({ onExit }: MemoryGameProps) {
  const [settings, setSettings] = React.useState<MemorySettings | null>(null);

  if (!settings) {
    return <MemorySettingsScreen onStart={setSettings} onBack={onExit} />;
  }

  return (
    <MemoryBoard
      settings={settings}
      onChangeSettings={() => setSettings(null)}
      onExit={onExit}
    />
  );
}
