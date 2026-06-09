/**
 * Full kana dataset with romaji, grouped into three sets:
 *   - "basic"   the 46 gojūon (五十音)
 *   - "dakuten" voiced & semi-voiced kana (が ざ だ ば / ぱ …)
 *   - "yoon"    contracted/combined kana (きゃ しゃ にゃ りゅ じょ …)
 *
 * Each entry also carries a lightweight "mnemonic picture" (an emoji) and a
 * short hint. For the basic set the emoji/hint are real shape mnemonics; for
 * derived kana the hint is compositional (base sound + the mark or small kana),
 * which is genuinely the easiest way to remember them, and the emoji is reused
 * from the base sound.
 *
 * Romaji are kept unique across the whole set (じ=ji vs ぢ=dji, ず=zu vs づ=dzu)
 * so romaji doubles as the pair-match key.
 */
export type Script = "hiragana" | "katakana" | "romaji";
export type KanaGroup = "basic" | "dakuten" | "yoon";
export type KanaRow =
  // basic
  | "a" | "ka" | "sa" | "ta" | "na" | "ha" | "ma" | "ya" | "ra" | "wa"
  // dakuten / handakuten
  | "ga" | "za" | "da" | "ba" | "pa"
  // yoon
  | "kya" | "sha" | "cha" | "nya" | "hya" | "mya" | "rya" | "gya" | "ja" | "bya" | "pya";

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

// compositional hint shared by both languages (it's notation, not prose)
const note = (s: string) => ({ en: s, it: s });

const BASIC: Kana[] = [
  // vowels
  { romaji: "a", hiragana: "あ", katakana: "ア", group: "basic", row: "a", emoji: "🍎", hint: { en: "an Apple", it: "una Mela (apple)" } },
  { romaji: "i", hiragana: "い", katakana: "イ", group: "basic", row: "a", emoji: "🐟", hint: { en: "two eels", it: "due anguille" } },
  { romaji: "u", hiragana: "う", katakana: "ウ", group: "basic", row: "a", emoji: "🐦", hint: { en: "a singing bird: u~", it: "un uccello che canta: u~" } },
  { romaji: "e", hiragana: "え", katakana: "エ", group: "basic", row: "a", emoji: "🏯", hint: { en: "an exotic castle", it: "un castello esotico" } },
  { romaji: "o", hiragana: "お", katakana: "オ", group: "basic", row: "a", emoji: "🏈", hint: { en: "an 'o'-shaped ball", it: "una palla a forma di 'o'" } },
  // k
  { romaji: "ka", hiragana: "か", katakana: "カ", group: "basic", row: "ka", emoji: "🪁", hint: { en: "a kite (ka-ite)", it: "un aquilone (ka)" } },
  { romaji: "ki", hiragana: "き", katakana: "キ", group: "basic", row: "ka", emoji: "🔑", hint: { en: "a key (ki)", it: "una chiave: key (ki)" } },
  { romaji: "ku", hiragana: "く", katakana: "ク", group: "basic", row: "ka", emoji: "🐦", hint: { en: "a cuckoo's beak", it: "il becco di un cucù" } },
  { romaji: "ke", hiragana: "け", katakana: "ケ", group: "basic", row: "ka", emoji: "🏋️", hint: { en: "a keg / kettlebell", it: "un kettlebell" } },
  { romaji: "ko", hiragana: "こ", katakana: "コ", group: "basic", row: "ka", emoji: "🪙", hint: { en: "two coins", it: "due monete (coin)" } },
  // s
  { romaji: "sa", hiragana: "さ", katakana: "サ", group: "basic", row: "sa", emoji: "🍶", hint: { en: "saké, cheers!", it: "saké, salute!" } },
  { romaji: "shi", hiragana: "し", katakana: "シ", group: "basic", row: "sa", emoji: "🎣", hint: { en: "a fishing hook: she fishes", it: "un amo da pesca" } },
  { romaji: "su", hiragana: "す", katakana: "ス", group: "basic", row: "sa", emoji: "🌀", hint: { en: "a swirly swing", it: "una spirale" } },
  { romaji: "se", hiragana: "せ", katakana: "セ", group: "basic", row: "sa", emoji: "🌱", hint: { en: "a seedling", it: "una piantina (seed)" } },
  { romaji: "so", hiragana: "そ", katakana: "ソ", group: "basic", row: "sa", emoji: "🧵", hint: { en: "sewing thread", it: "filo da cucire (sew)" } },
  // t
  { romaji: "ta", hiragana: "た", katakana: "タ", group: "basic", row: "ta", emoji: "⛳", hint: { en: "a golf tee", it: "un tee da golf" } },
  { romaji: "chi", hiragana: "ち", katakana: "チ", group: "basic", row: "ta", emoji: "🤸", hint: { en: "a cheerleader", it: "una cheerleader" } },
  { romaji: "tsu", hiragana: "つ", katakana: "ツ", group: "basic", row: "ta", emoji: "🌊", hint: { en: "a tsunami wave", it: "un'onda tsunami" } },
  { romaji: "te", hiragana: "て", katakana: "テ", group: "basic", row: "ta", emoji: "🎾", hint: { en: "a tennis racket", it: "una racchetta da tennis" } },
  { romaji: "to", hiragana: "と", katakana: "ト", group: "basic", row: "ta", emoji: "🦶", hint: { en: "a toe with a nail", it: "un dito del piede (toe)" } },
  // n
  { romaji: "na", hiragana: "な", katakana: "ナ", group: "basic", row: "na", emoji: "🙏", hint: { en: "a knot / nun praying", it: "un nodo / una suora" } },
  { romaji: "ni", hiragana: "に", katakana: "ニ", group: "basic", row: "na", emoji: "🦵", hint: { en: "two knees", it: "due ginocchia (knee)" } },
  { romaji: "nu", hiragana: "ぬ", katakana: "ヌ", group: "basic", row: "na", emoji: "🍜", hint: { en: "noodles", it: "noodles / tagliatelle" } },
  { romaji: "ne", hiragana: "ね", katakana: "ネ", group: "basic", row: "na", emoji: "🐱", hint: { en: "a curled-up cat (neko)", it: "un gatto (neko)" } },
  { romaji: "no", hiragana: "の", katakana: "ノ", group: "basic", row: "na", emoji: "🚫", hint: { en: "a no-entry sign", it: "un segnale di divieto (no)" } },
  // h
  { romaji: "ha", hiragana: "は", katakana: "ハ", group: "basic", row: "ha", emoji: "😄", hint: { en: "ha-ha laughing", it: "ah-ah, risata (ha)" } },
  { romaji: "hi", hiragana: "ひ", katakana: "ヒ", group: "basic", row: "ha", emoji: "😁", hint: { en: "a smile: hee!", it: "un sorriso: hee!" } },
  { romaji: "fu", hiragana: "ふ", katakana: "フ", group: "basic", row: "ha", emoji: "🗻", hint: { en: "Mt. Fuji", it: "il monte Fuji" } },
  { romaji: "he", hiragana: "へ", katakana: "ヘ", group: "basic", row: "ha", emoji: "⛰️", hint: { en: "a hill / heap", it: "una collina (hill)" } },
  { romaji: "ho", hiragana: "ほ", katakana: "ホ", group: "basic", row: "ha", emoji: "🎅", hint: { en: "ho-ho-ho!", it: "ho-ho-ho!" } },
  // m
  { romaji: "ma", hiragana: "ま", katakana: "マ", group: "basic", row: "ma", emoji: "🎏", hint: { en: "Mom on a pole", it: "Mamma su un palo (ma)" } },
  { romaji: "mi", hiragana: "み", katakana: "ミ", group: "basic", row: "ma", emoji: "🎵", hint: { en: "do-re-mi note", it: "la nota mi" } },
  { romaji: "mu", hiragana: "む", katakana: "ム", group: "basic", row: "ma", emoji: "🐮", hint: { en: "a cow says muu", it: "una mucca fa muu" } },
  { romaji: "me", hiragana: "め", katakana: "メ", group: "basic", row: "ma", emoji: "👁️", hint: { en: "an eye (me = eye in JP)", it: "un occhio (me)" } },
  { romaji: "mo", hiragana: "も", katakana: "モ", group: "basic", row: "ma", emoji: "🎣", hint: { en: "more fishing hooks", it: "altri ami (more)" } },
  // y
  { romaji: "ya", hiragana: "や", katakana: "ヤ", group: "basic", row: "ya", emoji: "🪀", hint: { en: "a yak / yo-yo", it: "uno yo-yo" } },
  { romaji: "yu", hiragana: "ゆ", katakana: "ユ", group: "basic", row: "ya", emoji: "🦄", hint: { en: "a unique unicorn", it: "un unicorno (you-nique)" } },
  { romaji: "yo", hiragana: "よ", katakana: "ヨ", group: "basic", row: "ya", emoji: "🪜", hint: { en: "a yo-yo on a hook", it: "uno yo-yo" } },
  // r
  { romaji: "ra", hiragana: "ら", katakana: "ラ", group: "basic", row: "ra", emoji: "🐰", hint: { en: "a rabbit", it: "un coniglio (rabbit)" } },
  { romaji: "ri", hiragana: "り", katakana: "リ", group: "basic", row: "ra", emoji: "🏞️", hint: { en: "a flowing river", it: "un fiume (river)" } },
  { romaji: "ru", hiragana: "る", katakana: "ル", group: "basic", row: "ra", emoji: "🔁", hint: { en: "a looping route", it: "un percorso ad anello" } },
  { romaji: "re", hiragana: "れ", katakana: "レ", group: "basic", row: "ra", emoji: "🏃", hint: { en: "a runner racing", it: "un corridore (race)" } },
  { romaji: "ro", hiragana: "ろ", katakana: "ロ", group: "basic", row: "ra", emoji: "🛣️", hint: { en: "a winding road", it: "una strada (road)" } },
  // w + n
  { romaji: "wa", hiragana: "わ", katakana: "ワ", group: "basic", row: "wa", emoji: "🌊", hint: { en: "a wave of water", it: "un'onda (water)" } },
  { romaji: "wo", hiragana: "を", katakana: "ヲ", group: "basic", row: "wa", emoji: "🤾", hint: { en: "whoa, a throw!", it: "whoa, un lancio!" } },
  { romaji: "n", hiragana: "ん", katakana: "ン", group: "basic", row: "wa", emoji: "🔚", hint: { en: "the ending sound: n", it: "il suono finale: n" } },
];

const DAKUTEN: Kana[] = [
  // g (か゛)
  { romaji: "ga", hiragana: "が", katakana: "ガ", group: "dakuten", row: "ga", emoji: "🪁", hint: note("ka + ゛") },
  { romaji: "gi", hiragana: "ぎ", katakana: "ギ", group: "dakuten", row: "ga", emoji: "🔑", hint: note("ki + ゛") },
  { romaji: "gu", hiragana: "ぐ", katakana: "グ", group: "dakuten", row: "ga", emoji: "🐦", hint: note("ku + ゛") },
  { romaji: "ge", hiragana: "げ", katakana: "ゲ", group: "dakuten", row: "ga", emoji: "🏋️", hint: note("ke + ゛") },
  { romaji: "go", hiragana: "ご", katakana: "ゴ", group: "dakuten", row: "ga", emoji: "🪙", hint: note("ko + ゛") },
  // z (さ゛)
  { romaji: "za", hiragana: "ざ", katakana: "ザ", group: "dakuten", row: "za", emoji: "🍶", hint: note("sa + ゛") },
  { romaji: "ji", hiragana: "じ", katakana: "ジ", group: "dakuten", row: "za", emoji: "🎣", hint: note("shi + ゛") },
  { romaji: "zu", hiragana: "ず", katakana: "ズ", group: "dakuten", row: "za", emoji: "🌀", hint: note("su + ゛") },
  { romaji: "ze", hiragana: "ぜ", katakana: "ゼ", group: "dakuten", row: "za", emoji: "🌱", hint: note("se + ゛") },
  { romaji: "zo", hiragana: "ぞ", katakana: "ゾ", group: "dakuten", row: "za", emoji: "🧵", hint: note("so + ゛") },
  // d (た゛)
  { romaji: "da", hiragana: "だ", katakana: "ダ", group: "dakuten", row: "da", emoji: "⛳", hint: note("ta + ゛") },
  { romaji: "dji", hiragana: "ぢ", katakana: "ヂ", group: "dakuten", row: "da", emoji: "🤸", hint: note("chi + ゛ (ji)") },
  { romaji: "dzu", hiragana: "づ", katakana: "ヅ", group: "dakuten", row: "da", emoji: "🌊", hint: note("tsu + ゛ (zu)") },
  { romaji: "de", hiragana: "で", katakana: "デ", group: "dakuten", row: "da", emoji: "🎾", hint: note("te + ゛") },
  { romaji: "do", hiragana: "ど", katakana: "ド", group: "dakuten", row: "da", emoji: "🦶", hint: note("to + ゛") },
  // b (は゛)
  { romaji: "ba", hiragana: "ば", katakana: "バ", group: "dakuten", row: "ba", emoji: "😄", hint: note("ha + ゛") },
  { romaji: "bi", hiragana: "び", katakana: "ビ", group: "dakuten", row: "ba", emoji: "😁", hint: note("hi + ゛") },
  { romaji: "bu", hiragana: "ぶ", katakana: "ブ", group: "dakuten", row: "ba", emoji: "🗻", hint: note("fu + ゛") },
  { romaji: "be", hiragana: "べ", katakana: "ベ", group: "dakuten", row: "ba", emoji: "⛰️", hint: note("he + ゛") },
  { romaji: "bo", hiragana: "ぼ", katakana: "ボ", group: "dakuten", row: "ba", emoji: "🎅", hint: note("ho + ゛") },
  // p (は゜ handakuten)
  { romaji: "pa", hiragana: "ぱ", katakana: "パ", group: "dakuten", row: "pa", emoji: "😄", hint: note("ha + ゜") },
  { romaji: "pi", hiragana: "ぴ", katakana: "ピ", group: "dakuten", row: "pa", emoji: "😁", hint: note("hi + ゜") },
  { romaji: "pu", hiragana: "ぷ", katakana: "プ", group: "dakuten", row: "pa", emoji: "🗻", hint: note("fu + ゜") },
  { romaji: "pe", hiragana: "ぺ", katakana: "ペ", group: "dakuten", row: "pa", emoji: "⛰️", hint: note("he + ゜") },
  { romaji: "po", hiragana: "ぽ", katakana: "ポ", group: "dakuten", row: "pa", emoji: "🎅", hint: note("ho + ゜") },
];

const YOON: Kana[] = [
  // k
  { romaji: "kya", hiragana: "きゃ", katakana: "キャ", group: "yoon", row: "kya", emoji: "🔑", hint: note("ki + ゃ") },
  { romaji: "kyu", hiragana: "きゅ", katakana: "キュ", group: "yoon", row: "kya", emoji: "🔑", hint: note("ki + ゅ") },
  { romaji: "kyo", hiragana: "きょ", katakana: "キョ", group: "yoon", row: "kya", emoji: "🔑", hint: note("ki + ょ") },
  // sh
  { romaji: "sha", hiragana: "しゃ", katakana: "シャ", group: "yoon", row: "sha", emoji: "🎣", hint: note("shi + ゃ") },
  { romaji: "shu", hiragana: "しゅ", katakana: "シュ", group: "yoon", row: "sha", emoji: "🎣", hint: note("shi + ゅ") },
  { romaji: "sho", hiragana: "しょ", katakana: "ショ", group: "yoon", row: "sha", emoji: "🎣", hint: note("shi + ょ") },
  // ch
  { romaji: "cha", hiragana: "ちゃ", katakana: "チャ", group: "yoon", row: "cha", emoji: "🤸", hint: note("chi + ゃ") },
  { romaji: "chu", hiragana: "ちゅ", katakana: "チュ", group: "yoon", row: "cha", emoji: "🤸", hint: note("chi + ゅ") },
  { romaji: "cho", hiragana: "ちょ", katakana: "チョ", group: "yoon", row: "cha", emoji: "🤸", hint: note("chi + ょ") },
  // n
  { romaji: "nya", hiragana: "にゃ", katakana: "ニャ", group: "yoon", row: "nya", emoji: "🦵", hint: note("ni + ゃ") },
  { romaji: "nyu", hiragana: "にゅ", katakana: "ニュ", group: "yoon", row: "nya", emoji: "🦵", hint: note("ni + ゅ") },
  { romaji: "nyo", hiragana: "にょ", katakana: "ニョ", group: "yoon", row: "nya", emoji: "🦵", hint: note("ni + ょ") },
  // h
  { romaji: "hya", hiragana: "ひゃ", katakana: "ヒャ", group: "yoon", row: "hya", emoji: "😁", hint: note("hi + ゃ") },
  { romaji: "hyu", hiragana: "ひゅ", katakana: "ヒュ", group: "yoon", row: "hya", emoji: "😁", hint: note("hi + ゅ") },
  { romaji: "hyo", hiragana: "ひょ", katakana: "ヒョ", group: "yoon", row: "hya", emoji: "😁", hint: note("hi + ょ") },
  // m
  { romaji: "mya", hiragana: "みゃ", katakana: "ミャ", group: "yoon", row: "mya", emoji: "🎵", hint: note("mi + ゃ") },
  { romaji: "myu", hiragana: "みゅ", katakana: "ミュ", group: "yoon", row: "mya", emoji: "🎵", hint: note("mi + ゅ") },
  { romaji: "myo", hiragana: "みょ", katakana: "ミョ", group: "yoon", row: "mya", emoji: "🎵", hint: note("mi + ょ") },
  // r
  { romaji: "rya", hiragana: "りゃ", katakana: "リャ", group: "yoon", row: "rya", emoji: "🏞️", hint: note("ri + ゃ") },
  { romaji: "ryu", hiragana: "りゅ", katakana: "リュ", group: "yoon", row: "rya", emoji: "🏞️", hint: note("ri + ゅ") },
  { romaji: "ryo", hiragana: "りょ", katakana: "リョ", group: "yoon", row: "rya", emoji: "🏞️", hint: note("ri + ょ") },
  // g
  { romaji: "gya", hiragana: "ぎゃ", katakana: "ギャ", group: "yoon", row: "gya", emoji: "🔑", hint: note("gi + ゃ") },
  { romaji: "gyu", hiragana: "ぎゅ", katakana: "ギュ", group: "yoon", row: "gya", emoji: "🔑", hint: note("gi + ゅ") },
  { romaji: "gyo", hiragana: "ぎょ", katakana: "ギョ", group: "yoon", row: "gya", emoji: "🔑", hint: note("gi + ょ") },
  // j
  { romaji: "ja", hiragana: "じゃ", katakana: "ジャ", group: "yoon", row: "ja", emoji: "🎣", hint: note("ji + ゃ") },
  { romaji: "ju", hiragana: "じゅ", katakana: "ジュ", group: "yoon", row: "ja", emoji: "🎣", hint: note("ji + ゅ") },
  { romaji: "jo", hiragana: "じょ", katakana: "ジョ", group: "yoon", row: "ja", emoji: "🎣", hint: note("ji + ょ (zyo)") },
  // b
  { romaji: "bya", hiragana: "びゃ", katakana: "ビャ", group: "yoon", row: "bya", emoji: "😁", hint: note("bi + ゃ") },
  { romaji: "byu", hiragana: "びゅ", katakana: "ビュ", group: "yoon", row: "bya", emoji: "😁", hint: note("bi + ゅ") },
  { romaji: "byo", hiragana: "びょ", katakana: "ビョ", group: "yoon", row: "bya", emoji: "😁", hint: note("bi + ょ") },
  // p
  { romaji: "pya", hiragana: "ぴゃ", katakana: "ピャ", group: "yoon", row: "pya", emoji: "😁", hint: note("pi + ゃ") },
  { romaji: "pyu", hiragana: "ぴゅ", katakana: "ピュ", group: "yoon", row: "pya", emoji: "😁", hint: note("pi + ゅ") },
  { romaji: "pyo", hiragana: "ぴょ", katakana: "ピョ", group: "yoon", row: "pya", emoji: "😁", hint: note("pi + ょ") },
];

export const KANA: Kana[] = [...BASIC, ...DAKUTEN, ...YOON];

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
  // "wa" also covers を (wo) and ん (n), per the standard gojūon layout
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
