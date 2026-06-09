import { KANA } from "@/data/kana";

import type { TypingLength } from "./types";

/** localStorage key — mirrors the language setting's `kana-quest:*` namespace. */
const STORAGE_KEY = "kana-quest:typing-profile";

export type LengthKey = "10" | "25" | "50" | "unlimited";

export interface KanaStat {
  correct: number;
  attempts: number;
}

/** Lifetime Speed Typing stats, persisted in the browser. */
export interface TypingProfile {
  version: 1;
  roundsPlayed: number;
  totalCorrect: number;
  totalWrong: number;
  totalSkipped: number;
  totalSeconds: number;
  /** Best kana/min across every round. */
  bestSpeedOverall: number;
  /** Best kana/min per round length. */
  bestSpeedByLength: Record<LengthKey, number>;
  /** Longest run of consecutive correct answers, ever. */
  longestStreak: number;
  /** Best sudden-death survival (correct answers before the first error). */
  bestSurvival: number;
  /** Per-kana tally keyed by canonical romaji. */
  kana: Record<string, KanaStat>;
}

/** A finished round's contribution to the profile. */
export interface RoundResult {
  length: TypingLength;
  suddenDeath: boolean;
  correct: number;
  wrong: number;
  skipped: number;
  seconds: number;
  /** kana/min for the round. */
  speed: number;
  /** Best streak reached within the round. */
  maxStreak: number;
  /** Per-kana deltas for this round, keyed by canonical romaji. */
  kana: Record<string, KanaStat>;
}

export function emptyProfile(): TypingProfile {
  return {
    version: 1,
    roundsPlayed: 0,
    totalCorrect: 0,
    totalWrong: 0,
    totalSkipped: 0,
    totalSeconds: 0,
    bestSpeedOverall: 0,
    bestSpeedByLength: { "10": 0, "25": 0, "50": 0, unlimited: 0 },
    longestStreak: 0,
    bestSurvival: 0,
    kana: {},
  };
}

export function lengthKey(length: TypingLength): LengthKey {
  return length === "unlimited" ? "unlimited" : (String(length) as LengthKey);
}

function num(v: unknown): number {
  return typeof v === "number" && Number.isFinite(v) ? v : 0;
}

/**
 * Coerce arbitrary parsed JSON into a valid `TypingProfile`, filling missing
 * fields with defaults. Returns null when the input is clearly not a profile
 * (so import can report an error); never throws.
 */
function normalize(obj: unknown): TypingProfile | null {
  if (!obj || typeof obj !== "object") return null;
  const o = obj as Record<string, unknown>;
  if (o.version !== 1) return null;

  const byLen = (o.bestSpeedByLength ?? {}) as Record<string, unknown>;
  const kanaIn = (o.kana ?? {}) as Record<string, unknown>;
  const kana: Record<string, KanaStat> = {};
  for (const [k, v] of Object.entries(kanaIn)) {
    if (v && typeof v === "object") {
      const s = v as Record<string, unknown>;
      kana[k] = { correct: num(s.correct), attempts: num(s.attempts) };
    }
  }

  return {
    version: 1,
    roundsPlayed: num(o.roundsPlayed),
    totalCorrect: num(o.totalCorrect),
    totalWrong: num(o.totalWrong),
    totalSkipped: num(o.totalSkipped),
    totalSeconds: num(o.totalSeconds),
    bestSpeedOverall: num(o.bestSpeedOverall),
    bestSpeedByLength: {
      "10": num(byLen["10"]),
      "25": num(byLen["25"]),
      "50": num(byLen["50"]),
      unlimited: num(byLen.unlimited),
    },
    longestStreak: num(o.longestStreak),
    bestSurvival: num(o.bestSurvival),
    kana,
  };
}

export function loadProfile(): TypingProfile {
  if (typeof window === "undefined") return emptyProfile();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProfile();
    return normalize(JSON.parse(raw)) ?? emptyProfile();
  } catch {
    return emptyProfile();
  }
}

export function saveProfile(profile: TypingProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    /* storage full / unavailable — stats are best-effort */
  }
}

export function resetProfile(): TypingProfile {
  const fresh = emptyProfile();
  saveProfile(fresh);
  return fresh;
}

/** Pure merge of a round result into a profile (returns a new profile). */
export function mergeRound(profile: TypingProfile, r: RoundResult): TypingProfile {
  const kana: Record<string, KanaStat> = {};
  for (const [key, stat] of Object.entries(profile.kana)) {
    kana[key] = { ...stat };
  }
  for (const [key, delta] of Object.entries(r.kana)) {
    const prev = kana[key] ?? { correct: 0, attempts: 0 };
    kana[key] = {
      correct: prev.correct + delta.correct,
      attempts: prev.attempts + delta.attempts,
    };
  }

  const lk = lengthKey(r.length);
  return {
    version: 1,
    roundsPlayed: profile.roundsPlayed + 1,
    totalCorrect: profile.totalCorrect + r.correct,
    totalWrong: profile.totalWrong + r.wrong,
    totalSkipped: profile.totalSkipped + r.skipped,
    totalSeconds: profile.totalSeconds + r.seconds,
    bestSpeedOverall: Math.max(profile.bestSpeedOverall, r.speed),
    bestSpeedByLength: {
      ...profile.bestSpeedByLength,
      [lk]: Math.max(profile.bestSpeedByLength[lk], r.speed),
    },
    longestStreak: Math.max(profile.longestStreak, r.maxStreak),
    bestSurvival: r.suddenDeath
      ? Math.max(profile.bestSurvival, r.correct)
      : profile.bestSurvival,
    kana,
  };
}

/** Load → merge → save in one step; returns the updated profile. */
export function recordRound(r: RoundResult): TypingProfile {
  const next = mergeRound(loadProfile(), r);
  saveProfile(next);
  return next;
}

const KANA_BY_ROMAJI = new Map(KANA.map((k) => [k.romaji, k]));

export interface WeakKana {
  romaji: string;
  /** Display character (hiragana, falling back to the romaji key). */
  display: string;
  pct: number;
  stat: KanaStat;
}

/** Kana with the lowest accuracy, lowest first. Needs `minAttempts` to qualify. */
export function weakestKana(
  profile: TypingProfile,
  limit = 8,
  minAttempts = 3,
): WeakKana[] {
  return Object.entries(profile.kana)
    .filter(([, s]) => s.attempts >= minAttempts)
    .map(([romaji, stat]) => ({
      romaji,
      display: KANA_BY_ROMAJI.get(romaji)?.hiragana ?? romaji,
      pct: Math.round((stat.correct / stat.attempts) * 100),
      stat,
    }))
    .sort((a, b) => a.pct - b.pct || b.stat.attempts - a.stat.attempts)
    .slice(0, limit);
}

/** Seconds → `hh:mm:ss` (or `mm:ss` under an hour). */
export function formatDuration(total: number): string {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = m.toString().padStart(2, "0");
  const ss = s.toString().padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

const DATA_MARKER = "--- DATA (do not edit) ---";

/** Render a profile as a human-readable `.txt` with a machine-readable tail. */
export function serializeProfile(profile: TypingProfile): string {
  const attempts = profile.totalCorrect + profile.totalWrong;
  const accuracy = attempts > 0 ? Math.round((profile.totalCorrect / attempts) * 100) : 0;
  const b = profile.bestSpeedByLength;

  const lines = [
    "Kana Quest — Speed Typing Profile",
    `Generated: ${new Date().toISOString().slice(0, 10)}`,
    "",
    `Rounds played: ${profile.roundsPlayed}`,
    `Correct: ${profile.totalCorrect}   Wrong: ${profile.totalWrong}   Skipped: ${profile.totalSkipped}`,
    `Accuracy: ${accuracy}%`,
    `Total time: ${formatDuration(profile.totalSeconds)}`,
    `Best speed: ${profile.bestSpeedOverall} kana/min  (10: ${b["10"]} · 25: ${b["25"]} · 50: ${b["50"]} · unlimited: ${b.unlimited})`,
    `Longest streak: ${profile.longestStreak}`,
    `Best survival (sudden death): ${profile.bestSurvival}`,
    "",
    "Weakest kana:",
  ];

  const weak = weakestKana(profile, 8);
  if (weak.length === 0) {
    lines.push("  (not enough data yet)");
  } else {
    for (const w of weak) {
      lines.push(`  ${w.display}  ${w.pct}% (${w.stat.correct}/${w.stat.attempts})`);
    }
  }

  lines.push("", DATA_MARKER, JSON.stringify(profile), "");
  return lines.join("\n");
}

/** Parse a `.txt` produced by `serializeProfile` (or raw JSON). Null if invalid. */
export function parseProfile(text: string): TypingProfile | null {
  const markerAt = text.indexOf(DATA_MARKER);
  const tail = markerAt >= 0 ? text.slice(markerAt + DATA_MARKER.length) : text;

  try {
    return normalize(JSON.parse(tail.trim()));
  } catch {
    const start = tail.indexOf("{");
    const end = tail.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return normalize(JSON.parse(tail.slice(start, end + 1)));
      } catch {
        return null;
      }
    }
    return null;
  }
}
