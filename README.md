# Kana Quest 仮名

A small collection of web mini-games for learning Japanese **hiragana,
katakana, and kanji**. Built with **React + Vite** (no Next.js).

UI available in **Italian** and **English** (toggle on the home screen,
remembered across visits).

## Games

- **Memory Match** ✅ — flip cards to pair the same sound across two scripts
  (hiragana ↔ katakana, hiragana ↔ romaji, katakana ↔ romaji, or mixed).
  Configurable board size and per-character emoji **mnemonics**.
- **Speed Typing** ✅ — see a kana, type its romaji. Choose the kana sets,
  the script (hiragana / katakana / both) and the round length (10/25/50 or
  unlimited). Accepts Kunrei/wāpuro spellings; live speed & accuracy.
- **Kanji Quiz** ✅ — see a word + its meaning, type the reading in **romaji or
  kana** (hiragana/katakana, long vowels optional). Vocabulary is the
  **Kaishi 1.5k** deck; pick the frequency pool (top 300 / 750 / all 1500) and
  round length.

### Vocabulary data

The Kanji Quiz uses the [Kaishi 1.5k](https://github.com/donkuri/Kaishi) Anki
deck (v2.4.1). The word list is extracted into `public/kaishi.json` by
`scripts/build-kaishi.mjs` (see the header in that file to regenerate it for a
new deck version). Meanings are in English. Audio/images from the deck are not
used.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
```

## Scripts

| Command           | Description                       |
| ----------------- | --------------------------------- |
| `npm run dev`     | Start the Vite dev server (HMR)   |
| `npm run build`   | Type-check and build for prod     |
| `npm run preview` | Preview the production build      |
| `npm run lint`    | Run ESLint                        |

## Stack & conventions

- **Build/runtime:** Vite + React 19 + TypeScript (no Next.js).
- **Styling:** Tailwind CSS v4 with design tokens declared in `@theme`
  (`src/index.css`). Use the token utilities (`bg-background`, `text-primary`,
  `rounded-md`, …) rather than hardcoded colors.
- **Components:** shadcn/ui-style primitives — Radix UI + `class-variance-authority`
  for variants, merged with a `cn()` helper (`src/lib/cn.ts`).
- **Data:** TanStack Query is wired up in `main.tsx` for future remote decks.
- **i18n:** a small typed context (`src/i18n`) with an IT/EN dictionary; every
  user-facing string goes through `t("...")` with keys present in both languages.

### Project structure

```
src/
  components/ui/      shadcn-style primitives (button, card, radio-group)
  data/kana.ts        full kana dataset (basic + dakuten + yoon) + romaji + mnemonics
  games/registry.ts   catalogue of games shown on the home screen
  features/
    home/             home screen + language toggle
    games/memory/     Memory Match (settings, board, card, game engine)
  i18n/               translations + LanguageProvider
  lib/cn.ts           class-merge helper
```

### Adding a game

1. Create a folder under `src/features/games/<id>/` exporting a component that
   takes an `onExit: () => void` prop.
2. Register it in `src/games/registry.ts` (`available: false` shows a
   "coming soon" badge).
3. Route it in `src/App.tsx`, and add any new strings to both languages in
   `src/i18n/translations.ts`.
