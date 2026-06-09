# Design — Per-row kana selection + Typing timer/stop fixes

Date: 2026-06-09

## Goal

Two improvements to Kana Quest:

1. **Per-row kana selection.** Replace the coarse 3-bucket character-set picker
   (`basic` / `dakuten` / `yoon`) with a fine-grained picker that lets the player
   choose individual **rows** (あ/a, か/ka, さ/sa, が/ga, ざ/za, きゃ/kya, しゃ/sha, …)
   and select multiple. Applied to **both** Memory Match and Speed Typing via the
   shared picker.
2. **Speed Typing — unlimited mode controls.**
   - Make the "stop and see results" button clearer in unlimited mode (the
     `finish()` action already exists; we make it prominent).
   - Start the timer **when the round loads**, not on the first keystroke.

## Feature 1 — per-row selection

### Data model (`src/data/kana.ts`)

A **row** is one consonant family (typically 5 kana, 3 for yōon). We add a `row`
field to every `Kana` and an explicit ordered table of rows for rendering.

```ts
export type KanaRow =
  // basic
  | "a" | "ka" | "sa" | "ta" | "na" | "ha" | "ma" | "ya" | "ra" | "wa"
  // dakuten / handakuten
  | "ga" | "za" | "da" | "ba" | "pa"
  // yoon
  | "kya" | "sha" | "cha" | "nya" | "hya" | "mya" | "rya" | "gya" | "ja" | "bya" | "pya";

export interface Kana {
  // …existing fields…
  group: KanaGroup;  // kept (drives section grouping)
  row: KanaRow;      // new
}

/** Ordered row metadata for the picker; representative glyph derived from KANA. */
export const KANA_ROWS: { id: KanaRow; group: KanaGroup }[] = [ /* in display order */ ];

/** Representative kana of a row (its first entry) — used for the chip label. */
export function rowRepresentative(row: KanaRow): Kana;

/** Kana belonging to any of the given rows. Replaces kanaInGroups. */
export function kanaInRows(rows: KanaRow[]): Kana[];
```

Row assignments:

| group | rows |
| --- | --- |
| basic | a (a i u e o), ka, sa, ta, na, ha, ma, ya (ya yu yo), ra, wa (wa wo n) |
| dakuten | ga, za, da, ba, pa |
| yoon | kya, sha, cha, nya, hya, mya, rya, gya, ja, bya, pya |

`kanaInGroups` is removed; its two callers (`deck.ts`, `useTypingGame.ts`) switch
to `kanaInRows`.

### Shared picker (`_shared/KanaGroupPicker.tsx` → `KanaRowPicker.tsx`)

Renamed to reflect what it now selects. New contract:

```ts
interface KanaRowPickerProps {
  value: KanaRow[];
  onChange: (rows: KanaRow[]) => void;
}
```

Layout (confirmed): three sections — **Base**, **Dakuten**, **Yōon** — each with a
header showing the section label and a **"Select all / Deselect all"** toggle, and
below it a responsive grid of row chips. Each chip shows the representative kana +
romaji (e.g. `あ / a`) with the existing checkbox-style active treatment
(`border-primary bg-primary/5` + check icon) reused from the current component.

Invariants:
- **At least one row stays selected globally.** Toggling a single chip off is
  blocked only when it is the last selected row anywhere.
- Section "select all" selects every row in that section; when all are already
  selected it deselects them, unless that would leave zero rows selected overall
  (then it is a no-op).

### Settings wiring

`MemorySettings` and `TypingSettings` change `groups: KanaGroup[]` → `rows: KanaRow[]`.
Defaults become **all basic rows**:

```ts
// shared helper
export const BASIC_ROWS: KanaRow[] = KANA_ROWS.filter(r => r.group === "basic").map(r => r.id);
```

- `memory/types.ts`: `DEFAULT_SETTINGS.rows = BASIC_ROWS`.
- `typing/types.ts`: `DEFAULT_TYPING_SETTINGS.rows = BASIC_ROWS`.
- `deck.ts`: `buildDeck(pairType, pairs, rows)` → `kanaInRows(rows)`.
- `useTypingGame.ts`: `kanaInRows(settings.rows)`.
- `MemorySettings.tsx` / `TypingSettings.tsx`: render `<KanaRowPicker value={settings.rows} onChange={…}/>`.

### Translations

Shared picker stops using the memory-prefixed keys. Add generic keys (both langs):

- `kana.rows.legend` — "Character sets" / "Set di caratteri"
- `kana.rows.hint` — "Pick which kana to practise (at least one)." / "Scegli quali kana esercitare (almeno uno)."
- `kana.rows.section.basic` / `.dakuten` / `.yoon` — "Base"/"Base", "Dakuten"/"Dakuten", "Yōon"/"Yōon"
- `kana.rows.selectAll` — "Select all" / "Seleziona tutto"
- `kana.rows.deselectAll` — "Clear" / "Deseleziona"

Remove the now-unused `memory.settings.groups`, `.groups.hint`, `.groups.basic`,
`.groups.dakuten`, `.groups.yoon` from both languages. Chip labels come from data,
so they need no translation.

## Feature 2 — Typing timer + stop button

### `useTypingGame.ts`

- Remove the `started` state and both `setStarted(true)` calls.
- The clock effect runs from mount until finished: `useEffect(..., [isFinished])`,
  ticking every second while `!isFinished`. `reset()` already sets `seconds = 0`
  and `isFinished = false`, so a new round restarts the clock cleanly.
- Net effect: the timer starts when the round loads, for **every** length
  (consistent), and `speed` (`correct/seconds*60`) keeps working.

### `TypingPlay.tsx`

- The unlimited-mode `finish()` button already renders (the Flag button). Make it
  the clear primary stop control: keep it shown only when `game.total === null`,
  give it a prominent variant, and use a "Stop & see results" label.
- Add/adjust translation `typing.action.finish` wording accordingly (both langs);
  results screen is unchanged and shows the already-running time.

## Out of scope / YAGNI

- No per-script row filtering (rows draw from both scripts as today).
- No persistence of selected rows across sessions.
- No new test framework — the repo has none.

## Testing

- `npm run build` (tsc typecheck + build) is the gate; the `TranslationKey` type
  fails the build if a key is missing from a language, and the `groups → rows`
  rename surfaces every stale reference at compile time.
- `npm run lint`.
- Manual verification in the browser:
  - Memory + Typing settings show the three sections; chips toggle; "select all"
    per section works; can't deselect the very last row.
  - Selecting only e.g. `ka` + `sa` restricts both games to those kana.
  - Typing unlimited: timer counts from load (before any keystroke); the stop
    button ends the round and shows results with the elapsed time.
```
