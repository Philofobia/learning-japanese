import * as React from "react";

import { TypingPlay } from "./TypingPlay";
import { TypingSettingsScreen } from "./TypingSettings";
import type { TypingSettings } from "./types";

interface TypingGameProps {
  /** Leave the game and return to the home screen. */
  onExit: () => void;
}

/**
 * Speed Typing entry point: settings → play (with a results screen on finish).
 * `runId` remounts the play screen so "play again" / settings changes start a
 * clean round.
 */
export function TypingGame({ onExit }: TypingGameProps) {
  const [settings, setSettings] = React.useState<TypingSettings | null>(null);

  if (!settings) {
    return <TypingSettingsScreen onStart={setSettings} onBack={onExit} />;
  }

  return (
    <TypingPlay
      settings={settings}
      onChangeSettings={() => setSettings(null)}
      onExit={onExit}
    />
  );
}
