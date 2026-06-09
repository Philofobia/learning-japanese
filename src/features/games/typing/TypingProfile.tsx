import * as React from "react";
import { ArrowLeft, Download, RotateCcw, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/i18n/LanguageProvider";

import {
  formatDuration,
  loadProfile,
  parseProfile,
  resetProfile,
  saveProfile,
  serializeProfile,
  weakestKana,
} from "./profile";

interface TypingProfileProps {
  onBack: () => void;
}

export function TypingProfileScreen({ onBack }: TypingProfileProps) {
  const { t } = useTranslation();
  const [profile, setProfile] = React.useState(() => loadProfile());
  const [importError, setImportError] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const attempts = profile.totalCorrect + profile.totalWrong;
  const accuracy = attempts > 0 ? Math.round((profile.totalCorrect / attempts) * 100) : 0;
  const weak = React.useMemo(() => weakestKana(profile, 8), [profile]);
  const b = profile.bestSpeedByLength;

  const handleExport = () => {
    const text = serializeProfile(profile);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kana-quest-profile.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-importing the same file
    if (!file) return;
    const parsed = parseProfile(await file.text());
    if (!parsed) {
      setImportError(true);
      return;
    }
    saveProfile(parsed);
    setProfile(parsed);
    setImportError(false);
  };

  const handleReset = () => {
    if (window.confirm(t("typing.profile.resetConfirm"))) {
      setProfile(resetProfile());
      setImportError(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("common.back")}
      </button>

      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {t("typing.profile.title")}
      </h1>
      <p className="mt-1 text-muted-foreground">{t("typing.profile.subtitle")}</p>

      {/* lifetime totals */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label={t("typing.profile.rounds")} value={String(profile.roundsPlayed)} />
        <Stat label={t("typing.profile.correct")} value={String(profile.totalCorrect)} />
        <Stat label={t("typing.profile.accuracy")} value={`${accuracy}%`} />
        <Stat label={t("typing.profile.wrong")} value={String(profile.totalWrong)} />
        <Stat label={t("typing.profile.skipped")} value={String(profile.totalSkipped)} />
        <Stat
          label={t("typing.profile.totalTime")}
          value={formatDuration(profile.totalSeconds)}
        />
        <Stat
          label={t("typing.profile.bestSpeed")}
          value={String(profile.bestSpeedOverall)}
        />
        <Stat
          label={t("typing.profile.longestStreak")}
          value={String(profile.longestStreak)}
        />
        <Stat
          label={t("typing.profile.bestSurvival")}
          value={String(profile.bestSurvival)}
        />
      </div>

      {/* best speed by length */}
      <Card className="mt-4">
        <CardContent className="p-4">
          <div className="mb-3 text-sm font-medium">{t("typing.profile.bestByLength")}</div>
          <div className="grid grid-cols-4 gap-3">
            <Stat label="10" value={String(b["10"])} />
            <Stat label="25" value={String(b["25"])} />
            <Stat label="50" value={String(b["50"])} />
            <Stat
              label={t("typing.settings.length.unlimited")}
              value={String(b.unlimited)}
            />
          </div>
        </CardContent>
      </Card>

      {/* weakest kana */}
      <Card className="mt-4">
        <CardContent className="p-4">
          <div className="mb-3 text-sm font-medium">{t("typing.profile.weakest")}</div>
          {weak.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {t("typing.profile.weakest.empty")}
            </p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {weak.map((w) => (
                <li
                  key={w.romaji}
                  className="flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2"
                >
                  <span className="font-jp text-2xl leading-none">{w.display}</span>
                  <span className="text-sm tabular-nums text-muted-foreground">
                    {w.pct}% ({w.stat.correct}/{w.stat.attempts})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* data management */}
      <div className="mt-8 flex flex-col gap-2">
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={handleExport}>
            <Download className="h-4 w-4" />
            {t("typing.profile.export")}
          </Button>
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
            {t("typing.profile.import")}
          </Button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".txt,text/plain"
          className="hidden"
          onChange={handleImport}
        />
        {importError && (
          <p className="text-sm text-error">{t("typing.profile.importError")}</p>
        )}
        <Button variant="ghost" onClick={handleReset}>
          <RotateCcw className="h-4 w-4" />
          {t("typing.profile.reset")}
        </Button>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-card px-3 py-2 text-center">
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className="text-lg font-semibold tabular-nums">{value}</div>
    </div>
  );
}
