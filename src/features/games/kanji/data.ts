/**
 * Kaishi 1.5k vocabulary, extracted from the official deck (kaishi-2.4.1) into
 * `public/kaishi.json` at build time. Fields are short-keyed to keep the file
 * small. Loaded on demand (the file is ~280 KB) rather than bundled.
 */
export interface KaishiWord {
  /** The word as written (kanji and/or kana). */
  w: string;
  /** Accepted readings, in hiragana. */
  r: string[];
  /** Same readings in katakana. */
  k: string[];
  /** Same readings in Hepburn romaji. */
  ro: string[];
  /** English meaning. */
  m: string;
  /** Example sentence (plain text). */
  s: string;
  /** Example sentence meaning. */
  sm: string;
  /** Frequency rank (lower = more common). */
  f: number;
}

let cache: KaishiWord[] | null = null;

/** Fetch and cache the Kaishi word list from the public asset. */
export async function loadKaishi(): Promise<KaishiWord[]> {
  if (cache) return cache;
  const res = await fetch(`${import.meta.env.BASE_URL}kaishi.json`);
  if (!res.ok) throw new Error(`Failed to load Kaishi deck (${res.status})`);
  cache = (await res.json()) as KaishiWord[];
  return cache;
}

/** Collapse Hepburn long vowels so "kyou" also accepts "kyo", "toukyou"→"tokyo". */
function collapseLongVowels(romaji: string): string {
  return romaji
    .replace(/ou/g, "o")
    .replace(/oo/g, "o")
    .replace(/uu/g, "u");
}

/**
 * Every string accepted as a correct answer for a word: its readings in
 * hiragana, katakana and romaji, plus long-vowel-collapsed romaji variants —
 * so the player can answer "in katakana or romaji" (or kana) however they like.
 */
export function acceptedAnswers(word: KaishiWord): Set<string> {
  const set = new Set<string>();
  for (const r of word.r) set.add(r);
  for (const k of word.k) set.add(k.toLowerCase());
  for (const ro of word.ro) {
    set.add(ro);
    set.add(collapseLongVowels(ro));
  }
  return set;
}

export function isCorrectAnswer(word: KaishiWord, input: string): boolean {
  const v = input.trim().toLowerCase();
  if (!v) return false;
  return acceptedAnswers(word).has(v);
}
