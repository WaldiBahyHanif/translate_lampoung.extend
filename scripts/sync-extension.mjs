import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const kamusPath = path.join(rootDir, "data", "kamus.json");
const fontPath = path.join(
  rootDir,
  "extension",
  "fonts",
  "aksara-Lampung-Unila-v4rev2.ttf"
);
const outKamusJs = path.join(rootDir, "extension", "kamus-data.js");
const outFontJs = path.join(rootDir, "extension", "font-data.js");

const kamusRaw = fs.readFileSync(kamusPath, "utf8");
const entries = JSON.parse(kamusRaw);
if (!Array.isArray(entries)) {
  throw new Error("data/kamus.json harus berupa array JSON.");
}

const kamusJs =
  "// File hasil sinkronisasi dari data/kamus.json. Jangan edit manual; jalankan: node scripts/sync-extension.mjs\n" +
  "var AKSARA_LAMPUNG_KAMUS = " +
  JSON.stringify(entries, null, 2) +
  ";\n";
fs.writeFileSync(outKamusJs, kamusJs, "utf8");

if (fs.existsSync(fontPath)) {
  const b64 = fs.readFileSync(fontPath).toString("base64");
  const fontJs =
    "// File hasil sinkronisasi dari extension/fonts/aksara-Lampung-Unila-v4rev2.ttf (Apache-2.0)\n" +
    "var AKSARA_LAMPUNG_FONT_B64 = " +
    JSON.stringify(b64) +
    ";\n";
  fs.writeFileSync(outFontJs, fontJs, "utf8");
}

console.log(
  `Sinkronisasi selesai: ${entries.length} entri kamus -> extension/kamus-data.js & extension/font-data.js`
);
