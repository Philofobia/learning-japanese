import * as React from "react";

import { TypingPlay } from "./TypingPlay";
import { TypingProfileScreen } from "./TypingProfile";
import { TypingSettingsScreen } from "./TypingSettings";
import type { TypingSettings } from "./types";

interface TypingGameProps {
  /** Leave the game and return to the home screen. */
  onExit: () => void;
}

/**
 * Speed Typing entry point: settings → play (with a results screen on finish),
 * plus a profile/stats screen reachable from settings and results. Returning
 * from the profile always lands back on the settings screen.
 */
export function TypingGame({ onExit }: TypingGameProps) {
  const [settings, setSettings] = React.useState<TypingSettings | null>(null);
  const [showProfile, setShowProfile] = React.useState(false);

  if (showProfile) {
    return (
      <TypingProfileScreen
        onBack={() => {
          setShowProfile(false);
          setSettings(null);
        }}
      />
    );
  }

  if (!settings) {
    return (
      <TypingSettingsScreen
        onStart={setSettings}
        onShowProfile={() => setShowProfile(true)}
        onBack={onExit}
      />
    );
  }

  return (
    <TypingPlay
      settings={settings}
      onChangeSettings={() => setSettings(null)}
      onShowProfile={() => setShowProfile(true)}
      onExit={onExit}
    />
  );
}
