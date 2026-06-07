import * as React from "react";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/i18n/LanguageProvider";

import { KanjiPlay } from "./KanjiPlay";
import { KanjiSettingsScreen } from "./KanjiSettings";
import { loadKaishi, type KaishiWord } from "./data";
import type { KanjiSettings } from "./types";

interface KanjiGameProps {
  onExit: () => void;
}

/**
 * Kanji typing game entry point: settings → load the Kaishi deck → play.
 * The deck (~280 KB) is fetched on demand and cached across rounds.
 */
export function KanjiGame({ onExit }: KanjiGameProps) {
  const { t } = useTranslation();
  const [settings, setSettings] = React.useState<KanjiSettings | null>(null);
  const [words, setWords] = React.useState<KaishiWord[] | null>(null);
  const [error, setError] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    loadKaishi()
      .then((w) => active && setWords(w))
      .catch(() => active && setError(true));
    return () => {
      active = false;
    };
  }, []);

  if (!settings) {
    return <KanjiSettingsScreen onStart={setSettings} onBack={onExit} />;
  }

  if (error) {
    return (
      <Centered>
        <p className="text-muted-foreground">{t("kanji.loadError")}</p>
        <Button variant="secondary" className="mt-4" onClick={onExit}>
          {t("common.back")}
        </Button>
      </Centered>
    );
  }

  if (!words) {
    return (
      <Centered>
        <p className="animate-pulse text-muted-foreground">{t("kanji.loading")}</p>
      </Centered>
    );
  }

  return (
    <KanjiPlay
      words={words}
      settings={settings}
      onChangeSettings={() => setSettings(null)}
      onExit={onExit}
    />
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center px-4 py-16 text-center">
      {children}
    </div>
  );
}
