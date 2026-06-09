# Per-row Kana Selection + Typing Timer/Stop — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let players pick individual kana rows (a, ka, sa, ga, kya…) in both games, and make Speed Typing's unlimited mode start its timer on load with a clear stop button.

**Architecture:** Add a `row` field + ordered `KANA_ROWS` table to the kana dataset, then rebuild the shared character-set picker into a sectioned per-row selector (Base / Dakuten / Yōon, each with select-all). Both games store `rows: KanaRow[]` instead of `groups: KanaGroup[]`. The Typing engine drops its "start on first keystroke" flag so the clock runs from mount.

**Tech Stack:** React 19 + TypeScript (strict) + Vite, Tailwind v4, lucide-react. **No test runner exists in this repo** — the verification gate for every task is `npm run build` (which runs `tsc -b` then `vite build`) plus `npm run lint`. The `TranslationKey` type and the `groups → rows` rename make the type-checker catch stale references, so it functions as our test. Manual browser checks are listed in the final task.

**Ordering note:** Tasks are ordered so `npm run build` stays green at the end of each task. `kanaInGroups` and the old translation keys are kept until their callers are migrated, then removed.

---

### Task 1: Add row data model to the kana dataset

**Files:**
- Modify: `src/data/kana.ts`

- [ ] **Step 1: Add the `KanaRow` type and a `row` field to the `Kana` interface**

In `src/data/kana.ts`, just below the existing `export type KanaGroup = ...` line (line 17), add:

```ts
export type KanaRow =
  // basic
  | "a" | "ka" | "sa" | "ta" | "na" | "ha" | "ma" | "ya" | "ra" | "wa"
  // dakuten / handakuten
  | "ga" | "za" | "da" | "ba" | "pa"
  // yoon
  | "kya" | "sha" | "cha" | "nya" | "hya" | "mya" | "rya" | "gya" | "ja" | "bya" | "pya";
```

Then add `row: KanaRow;` to the `Kana` interface, right after the `group: KanaGroup;` line:

```ts
export interface Kana {
  romaji: string;
  hiragana: string;
  katakana: string;
  group: KanaGroup;
  row: KanaRow;
  /** Mnemonic picture shown under the character. */
  emoji: string;
  hint: { en: string; it: string };
}
```

- [ ] **Step 2: Add `row` to every kana entry**

Add a `row: "<id>"` property (place it right after `group: "..."`) to each entry. Use this mapping — it follows the comment blocks already in the file:

`BASIC` array:
- `// vowels` block (a i u e o) → `row: "a"`
- `// k` block (ka ki ku ke ko) → `row: "ka"`
- `// s` block (sa shi su se so) → `row: "sa"`
- `// t` block (ta chi tsu te to) → `row: "ta"`
- `// n` block (na ni nu ne no) → `row: "na"`
- `// h` block (ha hi fu he ho) → `row: "ha"`
- `// m` block (ma mi mu me mo) → `row: "ma"`
- `// y` block (ya yu yo) → `row: "ya"`
- `// r` block (ra ri ru re ro) → `row: "ra"`
- `// w + n` block (wa wo n) → `row: "wa"`

`DAKUTEN` array:
- `// g` block (ga gi gu ge go) → `row: "ga"`
- `// z` block (za ji zu ze zo) → `row: "za"`
- `// d` block (da dji dzu de do) → `row: "da"`
- `// b` block (ba bi bu be bo) → `row: "ba"`
- `// p` block (pa pi pu pe po) → `row: "pa"`

`YOON` array:
- `// k` block (kya kyu kyo) → `row: "kya"`
- `// sh` block (sha shu sho) → `row: "sha"`
- `// ch` block (cha chu cho) → `row: "cha"`
- `// n` block (nya nyu nyo) → `row: "nya"`
- `// h` block (hya hyu hyo) → `row: "hya"`
- `// m` block (mya myu myo) → `row: "mya"`
- `// r` block (rya ryu ryo) → `row: "rya"`
- `// g` block (gya gyu gyo) → `row: "gya"`
- `// j` block (ja ju jo) → `row: "ja"`
- `// b` block (bya byu byo) → `row: "bya"`
- `// p` block (pya pyu pyo) → `row: "pya"`

Example for the first entry:

```ts
{ romaji: "a", hiragana: "あ", katakana: "ア", group: "basic", row: "a", emoji: "🍎", hint: { en: "an Apple", it: "una Mela (apple)" } },
```

- [ ] **Step 3: Add the row table and helpers below the `KANA` export**

After the existing `export const KANA: Kana[] = [...BASIC, ...DAKUTEN, ...YOON];` line and the existing `kanaInGroups` function, append:

```ts
/** Ordered row metadata, used to render the row picker grouped by set. */
export const KANA_ROWS: { id: KanaRow; group: KanaGroup }[] = [
  { id: "a", group: "basic" },
  { id: "ka", group: "basic" },
  { id: "sa", group: "basic" },
  { id: "ta", group: "basic" },
  { id: "na", group: "basic" },
  { id: "ha", group: "basic" },
  { id: "ma", group: "basic" },
  { id: "ya", group: "basic" },
  { id: "ra", group: "basic" },
  { id: "wa", group: "basic" },
  { id: "ga", group: "dakuten" },
  { id: "za", group: "dakuten" },
  { id: "da", group: "dakuten" },
  { id: "ba", group: "dakuten" },
  { id: "pa", group: "dakuten" },
  { id: "kya", group: "yoon" },
  { id: "sha", group: "yoon" },
  { id: "cha", group: "yoon" },
  { id: "nya", group: "yoon" },
  { id: "hya", group: "yoon" },
  { id: "mya", group: "yoon" },
  { id: "rya", group: "yoon" },
  { id: "gya", group: "yoon" },
  { id: "ja", group: "yoon" },
  { id: "bya", group: "yoon" },
  { id: "pya", group: "yoon" },
];

/** All basic-set row ids — the default selection for both games. */
export const BASIC_ROWS: KanaRow[] = KANA_ROWS.filter((r) => r.group === "basic").map(
  (r) => r.id,
);

const FIRST_OF_ROW = new Map<KanaRow, Kana>();
for (const k of KANA) {
  if (!FIRST_OF_ROW.has(k.row)) FIRST_OF_ROW.set(k.row, k);
}

/** The representative kana of a row (its first entry) — used for the chip label. */
export function rowRepresentative(row: KanaRow): Kana {
  return FIRST_OF_ROW.get(row)!;
}

/** Kana belonging to any of the given rows. */
export function kanaInRows(rows: KanaRow[]): Kana[] {
  return KANA.filter((k) => rows.includes(k.row));
}
```

Leave the existing `kanaInGroups` function in place for now (removed in Task 4).

- [ ] **Step 4: Verify it builds**

Run: `npm run build`
Expected: PASS (no type errors). The new `row` field is required, so a missed entry fails here with "Property 'row' is missing".

- [ ] **Step 5: Commit**

```bash
git add src/data/kana.ts
git commit -m "feat(kana): add per-row metadata and helpers"
```

---

### Task 2: Add the new translation keys

**Files:**
- Modify: `src/i18n/translations.ts`

- [ ] **Step 1: Add the `kana.rows.*` keys to the English (`en`) block**

In the `en` object, add these keys near the existing `memory.settings.groups` keys (around line 42):

```ts
  "kana.rows.legend": "Character sets",
  "kana.rows.hint": "Pick which kana to practise (at least one).",
  "kana.rows.section.basic": "Basic",
  "kana.rows.section.dakuten": "Dakuten",
  "kana.rows.section.yoon": "Yōon",
  "kana.rows.selectAll": "Select all",
  "kana.rows.deselectAll": "Clear",
```

- [ ] **Step 2: Add the same keys to the Italian (`it`) block**

In the `it` object, add the matching keys (around line 147):

```ts
  "kana.rows.legend": "Set di caratteri",
  "kana.rows.hint": "Scegli quali kana esercitare (almeno uno).",
  "kana.rows.section.basic": "Base",
  "kana.rows.section.dakuten": "Dakuten",
  "kana.rows.section.yoon": "Yōon",
  "kana.rows.selectAll": "Seleziona tutto",
  "kana.rows.deselectAll": "Deseleziona",
```

Keep the old `memory.settings.groups*` keys for now (removed in Task 5).

- [ ] **Step 3: Verify it builds**

Run: `npm run build`
Expected: PASS. If a key exists in one language but not the other, the `Translations` parity type fails here.

- [ ] **Step 4: Commit**

```bash
git add src/i18n/translations.ts
git commit -m "feat(i18n): add kana.rows.* keys for the row picker"
```

---

### Task 3: Create the sectioned `KanaRowPicker` component

**Files:**
- Create: `src/features/games/_shared/KanaRowPicker.tsx`

(Leave the existing `KanaGroupPicker.tsx` untouched in this task; it is still the one wired into the games. We swap and delete it in Task 4.)

- [ ] **Step 1: Write the new picker component**

Create `src/features/games/_shared/KanaRowPicker.tsx` with exactly:

```tsx
import { Check } from "lucide-react";

import { useTranslation } from "@/i18n/LanguageProvider";
import type { TranslationKey } from "@/i18n/translations";
import {
  KANA_ROWS,
  rowRepresentative,
  type KanaGroup,
  type KanaRow,
} from "@/data/kana";
import { cn } from "@/lib/cn";

const SECTIONS: { group: KanaGroup; labelKey: TranslationKey }[] = [
  { group: "basic", labelKey: "kana.rows.section.basic" },
  { group: "dakuten", labelKey: "kana.rows.section.dakuten" },
  { group: "yoon", labelKey: "kana.rows.section.yoon" },
];

interface KanaRowPickerProps {
  value: KanaRow[];
  onChange: (rows: KanaRow[]) => void;
}

/**
 * Per-row multi-select for the kana a game draws from, grouped into Base /
 * Dakuten / Yōon sections with a per-section select-all toggle. Always keeps at
 * least one row selected overall. Shared by the Memory and Typing settings.
 */
export function KanaRowPicker({ value, onChange }: KanaRowPickerProps) {
  const { t } = useTranslation();

  const toggleRow = (row: KanaRow) => {
    const has = value.includes(row);
    if (has && value.length === 1) return; // keep at least one overall
    onChange(has ? value.filter((r) => r !== row) : [...value, row]);
  };

  const toggleSection = (group: KanaGroup) => {
    const rows = KANA_ROWS.filter((r) => r.group === group).map((r) => r.id);
    const allSelected = rows.every((r) => value.includes(r));
    if (allSelected) {
      const next = value.filter((r) => !rows.includes(r));
      if (next.length === 0) return; // keep at least one overall
      onChange(next);
    } else {
      onChange([...value, ...rows.filter((r) => !value.includes(r))]);
    }
  };

  return (
    <fieldset>
      <legend className="text-sm font-medium">{t("kana.rows.legend")}</legend>
      <p className="mt-0.5 mb-3 text-xs text-muted-foreground">{t("kana.rows.hint")}</p>

      <div className="space-y-5">
        {SECTIONS.map((section) => {
          const rows = KANA_ROWS.filter((r) => r.group === section.group);
          const allSelected = rows.every((r) => value.includes(r.id));
          return (
            <div key={section.group}>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t(section.labelKey)}
                </span>
                <button
                  type="button"
                  onClick={() => toggleSection(section.group)}
                  className="rounded text-xs font-medium text-primary transition-colors hover:text-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {t(allSelected ? "kana.rows.deselectAll" : "kana.rows.selectAll")}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {rows.map((r) => {
                  const rep = rowRepresentative(r.id);
                  const active = value.includes(r.id);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      role="checkbox"
                      aria-checked={active}
                      onClick={() => toggleRow(r.id)}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-md border px-3 py-2 text-left transition-all duration-[var(--duration-fast)] ease-[var(--ease-soft)]",
                        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                        active
                          ? "border-primary bg-primary/5"
                          : "border-border bg-card hover:bg-muted/40",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                          active ? "border-primary bg-primary" : "border-border",
                        )}
                      >
                        {active && (
                          <Check className="h-3 w-3 text-primary-foreground" strokeWidth={3} />
                        )}
                      </span>
                      <span className="font-jp text-base leading-none">{rep.hiragana}</span>
                      <span className="text-sm text-muted-foreground">/ {rep.romaji}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
```

- [ ] **Step 2: Verify it builds**

Run: `npm run build`
Expected: PASS. (The component is not imported anywhere yet, but it must type-check.)

- [ ] **Step 3: Commit**

```bash
git add src/features/games/_shared/KanaRowPicker.tsx
git commit -m "feat(picker): add sectioned per-row KanaRowPicker"
```

---

### Task 4: Wire both games to rows and remove the old group picker

**Files:**
- Modify: `src/features/games/memory/types.ts`
- Modify: `src/features/games/memory/deck.ts`
- Modify: `src/features/games/memory/useMemoryGame.ts`
- Modify: `src/features/games/memory/MemorySettings.tsx`
- Modify: `src/features/games/typing/types.ts`
- Modify: `src/features/games/typing/useTypingGame.ts`
- Modify: `src/features/games/typing/TypingSettings.tsx`
- Modify: `src/data/kana.ts` (remove `kanaInGroups`)
- Delete: `src/features/games/_shared/KanaGroupPicker.tsx`

- [ ] **Step 1: Update memory `types.ts`**

In `src/features/games/memory/types.ts`, change the import on line 1 and the `groups` field + default:

```ts
import { type KanaRow, type Script, BASIC_ROWS } from "@/data/kana";
```

In the `MemorySettings` interface, replace the `groups` line:

```ts
  /** Which kana rows to draw from. At least one is always selected. */
  rows: KanaRow[];
```

In `DEFAULT_SETTINGS`, replace `groups: ["basic"],` with:

```ts
  rows: BASIC_ROWS,
```

- [ ] **Step 2: Update memory `deck.ts`**

In `src/features/games/memory/deck.ts`, change the import on line 1:

```ts
import { kanaInRows, type Kana, type KanaRow, type Script } from "@/data/kana";
```

Change the `buildDeck` signature and pool (lines 44-49):

```ts
export function buildDeck(
  pairType: PairType,
  pairs: number,
  rows: KanaRow[],
): MemoryCard[] {
  const pool = kanaInRows(rows);
```

- [ ] **Step 3: Update `useMemoryGame.ts`**

In `src/features/games/memory/useMemoryGame.ts`, replace `settings.groups` with `settings.rows` in all three places (lines 35, 55, 61):

- Line 35: `buildDeck(settings.pairType, settings.pairs, settings.rows),`
- Line 55: `setDeck(buildDeck(settings.pairType, settings.pairs, settings.rows));`
- Line 61: `}, [settings.pairType, settings.pairs, settings.rows]);`

- [ ] **Step 4: Update `MemorySettings.tsx`**

In `src/features/games/memory/MemorySettings.tsx`, change the picker import (line 8):

```ts
import { KanaRowPicker } from "@/features/games/_shared/KanaRowPicker";
```

Replace the picker usage (lines 81-84):

```tsx
          {/* character sets */}
          <KanaRowPicker
            value={settings.rows}
            onChange={(rows) => setSettings((s) => ({ ...s, rows }))}
          />
```

- [ ] **Step 5: Update typing `types.ts`**

In `src/features/games/typing/types.ts`, change the import (line 1) and the `groups` field + default:

```ts
import { type KanaRow, BASIC_ROWS } from "@/data/kana";
```

Replace the `groups` line in `TypingSettings`:

```ts
  /** Which kana rows to draw from. At least one is always selected. */
  rows: KanaRow[];
```

In `DEFAULT_TYPING_SETTINGS`, replace `groups: ["basic"],` with:

```ts
  rows: BASIC_ROWS,
```

- [ ] **Step 6: Update `useTypingGame.ts`**

In `src/features/games/typing/useTypingGame.ts`, change the import (line 3):

```ts
import { kanaInRows, type Kana } from "@/data/kana";
```

Replace the pool memo (line 35):

```ts
  const pool = React.useMemo(() => kanaInRows(settings.rows), [settings.rows]);
```

- [ ] **Step 7: Update `TypingSettings.tsx`**

In `src/features/games/typing/TypingSettings.tsx`, change the picker import (line 7):

```ts
import { KanaRowPicker } from "@/features/games/_shared/KanaRowPicker";
```

Replace the picker usage (lines 52-56):

```tsx
          {/* character sets */}
          <KanaRowPicker
            value={settings.rows}
            onChange={(rows) => setSettings((s) => ({ ...s, rows }))}
          />
```

- [ ] **Step 8: Remove `kanaInGroups` from `kana.ts`**

In `src/data/kana.ts`, delete the now-unused function (the original lines 173-176):

```ts
/** Kana belonging to any of the given groups. */
export function kanaInGroups(groups: KanaGroup[]): Kana[] {
  return KANA.filter((k) => groups.includes(k.group));
}
```

`KanaGroup` is still used by `KANA_ROWS`/`Kana`, so leave the type alone.

- [ ] **Step 9: Delete the old picker**

```bash
git rm src/features/games/_shared/KanaGroupPicker.tsx
```

- [ ] **Step 10: Verify it builds and lints**

Run: `npm run build`
Expected: PASS — no remaining references to `groups`, `kanaInGroups`, or `KanaGroupPicker`.

Run: `npm run lint`
Expected: PASS (no unused-import errors; e.g. `KanaGroup` is no longer imported in `deck.ts`).

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "feat(games): use per-row kana selection in Memory and Typing"
```

---

### Task 5: Remove the obsolete group translation keys

**Files:**
- Modify: `src/i18n/translations.ts`

- [ ] **Step 1: Delete the old keys from both languages**

In `src/i18n/translations.ts`, remove these five lines from the `en` block (around lines 38-42) and the matching five from the `it` block (around lines 143-147):

```ts
  "memory.settings.groups": ...,
  "memory.settings.groups.hint": ...,
  "memory.settings.groups.basic": ...,
  "memory.settings.groups.dakuten": ...,
  "memory.settings.groups.yoon": ...,
```

- [ ] **Step 2: Confirm nothing references them**

Run: `npm run build`
Expected: PASS. If any component still uses a removed key, `t("...")` fails the `TranslationKey` type here. (After Task 4 there should be none.)

- [ ] **Step 3: Commit**

```bash
git add src/i18n/translations.ts
git commit -m "chore(i18n): drop unused group character-set keys"
```

---

### Task 6: Typing — start timer on load and clarify the stop button

**Files:**
- Modify: `src/features/games/typing/useTypingGame.ts`
- Modify: `src/features/games/typing/TypingPlay.tsx`

- [ ] **Step 1: Drop the `started` flag so the clock runs from mount**

In `src/features/games/typing/useTypingGame.ts`:

Remove the `started` state declaration (line 65):

```ts
  const [started, setStarted] = React.useState(false);
```

In `reset` (around line 84), remove the line:

```ts
    setStarted(false);
```

Change the timer effect (lines 89-93) to run whenever the round is not finished:

```ts
  // timer ticks from when the round loads until it finishes
  React.useEffect(() => {
    if (isFinished) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isFinished]);
```

In `onInput` (around line 112), remove the line:

```ts
      setStarted(true);
```

In `skip` (around line 135), remove the line:

```ts
    setStarted(true);
```

- [ ] **Step 2: Make the unlimited stop button prominent**

In `src/features/games/typing/TypingPlay.tsx`, the unlimited-mode finish button already renders (lines 124-129). Replace that block so it uses a prominent variant:

```tsx
          {game.total === null && (
            <Button size="sm" onClick={game.finish}>
              <Flag className="h-4 w-4" />
              {t("typing.action.finish")}
            </Button>
          )}
```

(Drop the `variant="secondary"` so it uses the default/primary button style and reads as the main stop action.)

- [ ] **Step 3: Sharpen the stop-button label**

In `src/i18n/translations.ts`, update the `typing.action.finish` value in both languages so it reads as a stop action. Find the existing `"typing.action.finish"` entries and set them to:

- `en`: `"typing.action.finish": "Stop & see results",`
- `it`: `"typing.action.finish": "Ferma e vedi i risultati",`

(If the existing English/Italian text already conveys this, keep it — the key already exists, so only the value changes; do not add a new key.)

- [ ] **Step 4: Verify it builds and lints**

Run: `npm run build`
Expected: PASS — no references to the removed `started`/`setStarted` remain.

Run: `npm run lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/games/typing/useTypingGame.ts src/features/games/typing/TypingPlay.tsx src/i18n/translations.ts
git commit -m "feat(typing): start timer on load and clarify the stop button"
```

---

### Task 7: Manual verification

**Files:** none (run the app).

- [ ] **Step 1: Start the dev server**

Run: `npm run dev`
Open the printed local URL.

- [ ] **Step 2: Check the Memory Match settings**

- The "Character sets" section shows three groups: **Basic**, **Dakuten**, **Yōon**.
- Each section has a **Select all / Clear** toggle in its header.
- Each chip shows a representative kana + romaji (e.g. `あ / a`, `か / ka`, `きゃ / kya`).
- Clicking a section's "Select all" selects every chip in it; clicking again clears them — but the very last selected row anywhere cannot be deselected.
- Start a game with only e.g. `ka` + `sa` selected and confirm only those kana appear on the board.

- [ ] **Step 3: Check the Speed Typing settings**

- Same per-row picker appears and behaves identically.
- Start a game restricted to a couple of rows and confirm only those kana are prompted.

- [ ] **Step 4: Check the Typing timer + stop button (unlimited)**

- Choose **unlimited** length and start. The **Time** stat begins counting up immediately, before you type anything.
- A prominent **"Stop & see results"** button is visible. Clicking it ends the round and shows the results screen with the elapsed time and stats.
- Use **Play again** and confirm the timer resets to 00:00 and starts counting again.

- [ ] **Step 5: Check fixed-length rounds still work**

- Start a 10-kana round; confirm the timer starts on load, answering advances the count, and the round ends after 10 with correct results.

---

## Self-Review notes

- **Spec coverage:** Feature 1 data model → Task 1; picker → Task 3; both-game wiring + defaults → Task 4; translations → Tasks 2 & 5. Feature 2 timer-on-load → Task 6 Step 1; prominent stop button → Task 6 Steps 2-3. Manual checks → Task 7.
- **Type consistency:** `KanaRow`, `KANA_ROWS`, `BASIC_ROWS`, `rowRepresentative`, `kanaInRows` defined in Task 1 are used with identical names in Tasks 3-4. `MemorySettings.rows` / `TypingSettings.rows` and `buildDeck(..., rows)` are consistent across Task 4.
- **No test runner:** every task gates on `npm run build` (`tsc -b` + `vite build`) and, where relevant, `npm run lint`, plus the Task 7 manual pass — there is no unit-test framework in this repo.
