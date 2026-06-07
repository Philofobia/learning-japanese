/**
 * Build `public/kaishi.json` from the Kaishi 1.5k Anki deck (.apkg).
 *
 * The .apkg is a zip containing `collection.anki21b`, a zstd-compressed SQLite
 * database. This script decompresses it, reads the "Kaishi 1.5k" notes, and
 * emits a compact JSON array of { w, r, k, ro, m, s, sm, f } used by the
 * Kanji Quiz game.
 *
 * Usage (one-off; deps are not part of the app):
 *   1. Get the deck: https://github.com/donkuri/Kaishi/releases  (e.g. v2.4.1)
 *   2. unzip "Kaishi.1.5k.vX.Y.Z.apkg" -d /tmp/kaishi
 *   3. npm i -D fzstd
 *   4. node scripts/build-kaishi.mjs /tmp/kaishi/collection.anki21b
 *
 * Requires Node 22+ (node:sqlite). Romaji is generated in Hepburn with proper
 * yōon / sokuon / long-vowel handling.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import * as fzstd from "fzstd";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, "../public/kaishi.json");

const src = process.argv[2];
if (!src) {
  console.error("usage: node scripts/build-kaishi.mjs <path-to-collection.anki21b>");
  process.exit(1);
}

const ROMAJI = {
  あ:"a",い:"i",う:"u",え:"e",お:"o",か:"ka",き:"ki",く:"ku",け:"ke",こ:"ko",
  さ:"sa",し:"shi",す:"su",せ:"se",そ:"so",た:"ta",ち:"chi",つ:"tsu",て:"te",と:"to",
  な:"na",に:"ni",ぬ:"nu",ね:"ne",の:"no",は:"ha",ひ:"hi",ふ:"fu",へ:"he",ほ:"ho",
  ま:"ma",み:"mi",む:"mu",め:"me",も:"mo",や:"ya",ゆ:"yu",よ:"yo",
  ら:"ra",り:"ri",る:"ru",れ:"re",ろ:"ro",わ:"wa",ゐ:"wi",ゑ:"we",を:"wo",ん:"n",
  が:"ga",ぎ:"gi",ぐ:"gu",げ:"ge",ご:"go",ざ:"za",じ:"ji",ず:"zu",ぜ:"ze",ぞ:"zo",
  だ:"da",ぢ:"ji",づ:"zu",で:"de",ど:"do",ば:"ba",び:"bi",ぶ:"bu",べ:"be",ぼ:"bo",
  ぱ:"pa",ぴ:"pi",ぷ:"pu",ぺ:"pe",ぽ:"po",ぁ:"a",ぃ:"i",ぅ:"u",ぇ:"e",ぉ:"o",
  きゃ:"kya",きゅ:"kyu",きょ:"kyo",しゃ:"sha",しゅ:"shu",しょ:"sho",
  ちゃ:"cha",ちゅ:"chu",ちょ:"cho",にゃ:"nya",にゅ:"nyu",にょ:"nyo",
  ひゃ:"hya",ひゅ:"hyu",ひょ:"hyo",みゃ:"mya",みゅ:"myu",みょ:"myo",
  りゃ:"rya",りゅ:"ryu",りょ:"ryo",ぎゃ:"gya",ぎゅ:"gyu",ぎょ:"gyo",
  じゃ:"ja",じゅ:"ju",じょ:"jo",びゃ:"bya",びゅ:"byu",びょ:"byo",
  ぴゃ:"pya",ぴゅ:"pyu",ぴょ:"pyo",しぇ:"she",ちぇ:"che",じぇ:"je",
  てぃ:"ti",とぅ:"tu",ふぁ:"fa",ふぃ:"fi",ふぇ:"fe",ふぉ:"fo",
  でぃ:"di",どぅ:"du",うぃ:"wi",うぇ:"we",うぉ:"wo",
};
const VOWEL = { a: 1, i: 1, u: 1, e: 1, o: 1 };

const kataToHira = (s) =>
  [...s].map((c) => {
    const n = c.charCodeAt(0);
    return n >= 0x30a1 && n <= 0x30f6 ? String.fromCharCode(n - 0x60) : c;
  }).join("");
const hiraToKata = (s) =>
  [...s].map((c) => {
    const n = c.charCodeAt(0);
    return n >= 0x3041 && n <= 0x3096 ? String.fromCharCode(n + 0x60) : c;
  }).join("");

function romanize(readingRaw) {
  const s = kataToHira(readingRaw);
  let out = "", sokuon = false, lastVowel = "";
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === "っ") { sokuon = true; continue; }
    if (ch === "ー") { out += lastVowel; continue; }
    let r;
    if (i + 1 < s.length && ROMAJI[ch + s[i + 1]]) { r = ROMAJI[ch + s[i + 1]]; i++; }
    else r = ROMAJI[ch] ?? ch;
    if (sokuon) { r = r.startsWith("ch") ? "t" + r : r[0] + r; sokuon = false; }
    out += r;
    if (VOWEL[r[r.length - 1]]) lastVowel = r[r.length - 1];
  }
  return out;
}

const stripHtml = (s) =>
  (s || "")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/\[sound:[^\]]*\]/g, "")
    .replace(/\s+/g, " ")
    .trim();

// decompress collection.anki21b (zstd) -> temp sqlite
const tmp = path.join(path.dirname(src), "_kaishi_tmp.sqlite");
fs.writeFileSync(tmp, Buffer.from(fzstd.decompress(new Uint8Array(fs.readFileSync(src)))));

const db = new DatabaseSync(tmp);
// avoid WHERE on `name` (Anki uses a custom `unicase` collation node lacks)
const nt =
  db.prepare("SELECT id, name FROM notetypes").all().find((x) => x.name === "Kaishi 1.5k");
const fieldNames = [];
for (const f of db.prepare("SELECT ord, name FROM fields WHERE ntid=? ORDER BY ord").all(nt.id))
  fieldNames[f.ord] = f.name;
const idx = (name) => fieldNames.indexOf(name);

const SEP = /[・･/／、,]+/;
const items = [];
for (const row of db.prepare("SELECT flds FROM notes WHERE mid=?").all(nt.id)) {
  const f = row.flds.split("\x1f");
  const w = stripHtml(f[idx("Word")]);
  const readingRaw = stripHtml(f[idx("Word Reading")]);
  const m = stripHtml(f[idx("Word Meaning")]);
  if (!w || !readingRaw || !m) continue;
  const r = readingRaw.split(SEP).map((x) => x.trim()).filter(Boolean);
  if (!r.length) continue;
  items.push({
    w,
    r,
    k: r.map(hiraToKata),
    ro: [...new Set(r.map(romanize))],
    m,
    s: stripHtml(f[idx("Sentence")]),
    sm: stripHtml(f[idx("Sentence Meaning")]),
    f: Number(stripHtml(f[idx("Frequency")])) || 9999,
  });
}
items.sort((a, b) => a.f - b.f);
db.close();
fs.rmSync(tmp, { force: true });

fs.writeFileSync(OUT, JSON.stringify(items));
console.log(`wrote ${items.length} words to ${OUT} (${(fs.statSync(OUT).size / 1024).toFixed(0)} KB)`);
