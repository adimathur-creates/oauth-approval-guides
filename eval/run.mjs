/* Blind test: the generator researches each library app from nothing, then we count which key facts it found.
   Run: GEMINI_API_KEY=... node eval/run.mjs            (all eight)
        GEMINI_API_KEY=... node eval/run.mjs slack gmail */
import "../public/data.js"; import "../public/engine.js"; import { investigate, access } from "../api/research.js"; import { writeFileSync } from "node:fs";
if (!access()) { console.error("Set GEMINI_API_KEY, ANTHROPIC_API_KEY or AI_GATEWAY_API_KEY first."); process.exit(1); }
const E = Engine, want = process.argv.slice(2), out = []; let hit = 0, all = 0;
for (const g of LIBRARY.filter(g => !want.length || want.includes(g.id))) {
  const t = Date.now(); let row;
  try {
    const v = { errors: [] }; await investigate(g.name, access(), m => { if (m.t === "guide") Object.assign(v, m); });
    if (!v.guide) row = { app: g.name, refused: v.errors.join(" ") };
    else { const s = E.grade(v.guide, g.facts); hit += s.filter(x => x.hit).length; row = { app: g.name, found: `${s.filter(x => x.hit).length}/${s.length}`, missed: s.filter(x => !x.hit).map(x => x.label), notes: v.notes, guide: v.guide }; }
  } catch (e) { row = { app: g.name, refused: e.message }; }
  all += g.facts.length; row.seconds = Math.round((Date.now() - t) / 1000); out.push(row);
  console.log(row.app, row.found || "REFUSED: " + row.refused, row.missed?.length ? "missed: " + row.missed.join("; ") : "", row.seconds + "s");
}
console.log(`\n${hit} of ${all} key facts found. Refused guides count as zero. This is a word match, so read the misses.`);
writeFileSync(new URL("./last-run.json", import.meta.url), JSON.stringify({ at: new Date().toISOString(), hit, all, out }, null, 2));
