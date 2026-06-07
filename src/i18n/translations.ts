export type Language = "it" | "en";

/**
 * Flat translation dictionary. Keep keys grouped by area with dot-style names.
 * Add a new key to BOTH languages — the `Translations` type enforces parity.
 */
const en = {
  "app.title": "Kana Quest",
  "app.subtitle": "Play your way to fluent hiragana, katakana & kanji",

  "language.label": "Interface language",
  "language.it": "Italiano",
  "language.en": "English",

  "home.chooseGame": "Choose a game",
  "home.start": "Start game",
  "home.comingSoon": "Coming soon",

  "game.memory.title": "Memory Match",
  "game.memory.desc": "Flip cards to pair the same sound across two scripts.",
  "game.kanji.title": "Kanji Quiz",
  "game.kanji.desc": "Match kanji to their meaning and reading.",
  "game.typing.title": "Speed Typing",
  "game.typing.desc": "Type the romaji for each kana before time runs out.",

  "common.back": "Back",
  "common.cancel": "Cancel",

  "memory.settings.title": "Memory Match — settings",
  "memory.settings.subtitle": "Choose what each matching pair should be.",
  "memory.settings.pairType": "Match each pair as",
  "memory.settings.pairType.hiraKata": "Hiragana ↔ Katakana",
  "memory.settings.pairType.hiraRomaji": "Hiragana ↔ Romaji",
  "memory.settings.pairType.kataRomaji": "Katakana ↔ Romaji",
  "memory.settings.pairType.hiraKataRomaji": "Mixed (any two scripts)",
  "memory.settings.size": "Board size",
  "memory.settings.size.pairs": "{count} pairs",
  "memory.settings.groups": "Character sets",
  "memory.settings.groups.hint": "Pick which kana to draw from (at least one).",
  "memory.settings.groups.basic": "Basic — gojūon (あ か さ…)",
  "memory.settings.groups.dakuten": "Voiced — dakuten (が ざ だ ば ぱ)",
  "memory.settings.groups.yoon": "Combined — yōon (きゃ しゃ にゃ りゅ じょ)",
  "memory.settings.mnemonic": "Mnemonic helpers",
  "memory.settings.mnemonic.hint": "Show a small picture (and optional hint) under each character.",
  "memory.settings.mnemonic.off": "Off",
  "memory.settings.mnemonic.emoji": "Emoji only",
  "memory.settings.mnemonic.full": "Emoji + hint",
  "memory.settings.start": "Start playing",

  "memory.hud.moves": "Moves",
  "memory.hud.matches": "Matches",
  "memory.hud.time": "Time",
  "memory.action.restart": "Restart",
  "memory.action.newSettings": "Change settings",
  "memory.win.title": "Board cleared! 🎉",
  "memory.win.summary": "{moves} moves · {time}",
  "memory.win.again": "Play again",
} as const;

export type TranslationKey = keyof typeof en;
type Translations = Record<TranslationKey, string>;

const it: Translations = {
  "app.title": "Kana Quest",
  "app.subtitle": "Gioca e impara hiragana, katakana e kanji",

  "language.label": "Lingua dell'interfaccia",
  "language.it": "Italiano",
  "language.en": "English",

  "home.chooseGame": "Scegli un gioco",
  "home.start": "Inizia",
  "home.comingSoon": "In arrivo",

  "game.memory.title": "Memory",
  "game.memory.desc": "Gira le carte e abbina lo stesso suono in due scritture.",
  "game.kanji.title": "Quiz Kanji",
  "game.kanji.desc": "Abbina i kanji al loro significato e lettura.",
  "game.typing.title": "Digitazione Veloce",
  "game.typing.desc": "Scrivi il romaji di ogni kana prima dello scadere del tempo.",

  "common.back": "Indietro",
  "common.cancel": "Annulla",

  "memory.settings.title": "Memory — impostazioni",
  "memory.settings.subtitle": "Scegli cosa deve abbinare ogni coppia.",
  "memory.settings.pairType": "Abbina ogni coppia come",
  "memory.settings.pairType.hiraKata": "Hiragana ↔ Katakana",
  "memory.settings.pairType.hiraRomaji": "Hiragana ↔ Romaji",
  "memory.settings.pairType.kataRomaji": "Katakana ↔ Romaji",
  "memory.settings.pairType.hiraKataRomaji": "Misto (due scritture qualsiasi)",
  "memory.settings.size": "Dimensione del tabellone",
  "memory.settings.size.pairs": "{count} coppie",
  "memory.settings.groups": "Set di caratteri",
  "memory.settings.groups.hint": "Scegli da quali kana pescare (almeno uno).",
  "memory.settings.groups.basic": "Base — gojūon (あ か さ…)",
  "memory.settings.groups.dakuten": "Sonori — dakuten (が ざ だ ば ぱ)",
  "memory.settings.groups.yoon": "Combinati — yōon (きゃ しゃ にゃ りゅ じょ)",
  "memory.settings.mnemonic": "Aiuti mnemonici",
  "memory.settings.mnemonic.hint":
    "Mostra una piccola immagine (e un suggerimento opzionale) sotto ogni carattere.",
  "memory.settings.mnemonic.off": "Nessuno",
  "memory.settings.mnemonic.emoji": "Solo emoji",
  "memory.settings.mnemonic.full": "Emoji + suggerimento",
  "memory.settings.start": "Inizia a giocare",

  "memory.hud.moves": "Mosse",
  "memory.hud.matches": "Coppie",
  "memory.hud.time": "Tempo",
  "memory.action.restart": "Ricomincia",
  "memory.action.newSettings": "Cambia impostazioni",
  "memory.win.title": "Tabellone completato! 🎉",
  "memory.win.summary": "{moves} mosse · {time}",
  "memory.win.again": "Gioca ancora",
};

export const translations: Record<Language, Translations> = { en, it };
