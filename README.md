# Kana Quest 仮名

A small collection of web mini-games for learning Japanese **hiragana,
katakana, and kanji**. Built with **React + Vite** (no Next.js).

UI available in **Italian** and **English** (toggle on the home screen,
remembered across visits).

## Games

- **Memory Match** ✅ — flip cards to pair the same sound across two scripts
  (hiragana ↔ katakana, hiragana ↔ romaji, katakana ↔ romaji, or mixed).
  Configurable board size and per-character emoji **mnemonics**.
- **Kanji Quiz** 🔜 — _coming soon_
- **Speed Typing** 🔜 — _coming soon_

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

Tailwind CSS v4, shadcn/ui-style components (Radix + CVA + `cn`), TanStack
Query, and a lightweight i18n context. See **[CLAUDE.md](./CLAUDE.md)** for the
full stack rationale, styling conventions, and how to add a new game.
