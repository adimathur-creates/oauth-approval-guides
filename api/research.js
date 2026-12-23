/* POST {app}. Streams one JSON object per line while it works:
   {t:"open",url,ok}  {t:"step",n}  {t:"guide",guide,notes}  {t:"checks",checks}  {t:"error",message}
   The agent picks pages, this code opens them, and the guide may only use what was opened.
   Prompts are built here, so nobody can use this as a free chatbot. */
import "../public/engine.js";
export const config = { maxDuration: 300 };
const E = globalThis.Engine, hits = new Map(), HOUR = 36e5;
const allowed = ip => { const now = Date.now(), h = (hits.get(ip) || []).filter(t => now - t < HOUR); if (h.length >= 8) return false; h.push(now); hits.set(ip, h); if (hits.size > 5000) hits.clear(); return true; };

/* ---------- the model: any one of these keys will do ---------- */
export function access(oidc) {
  const v = process.env, gate = v.AI_GATEWAY_API_KEY || oidc || v.VERCEL_OIDC_TOKEN;
  if (v.GEMINI_API_KEY) return { kind: "gemini", key: v.GEMINI_API_KEY, models: (v.RESEARCH_MODEL || "gemini-3.8-flash,gemini-3.6-flash,gemini-3.5-flash-lite").split(",") };
  if (v.ANTHROPIC_API_KEY) return { kind: "claude", url: "https://api.anthropic.com/v1/messages", auth: { "x-api-key": v.ANTHROPIC_API_KEY }, models: [v.RESEARCH_MODEL || "claude-sonnet-5-6"] };
  if (gate) return { kind: "claude", url: "https://ai-gateway.vercel.sh/v1/messages", auth: { authorization: `Bearer ${gate}` }, models: [v.RESEARCH_MODEL || "anthropic/claude-sonnet-5.6"] };
  return null;
}
/* Free models are often busy. A busy one goes to the back of the line for the rest of this run. */
async function think(ai, prompt, quick) {
  let last = 0; const line = [...ai.models, ...ai.models.slice(0, 2)];
  for (const [i, model] of line.entries()) {
    if (i === ai.models.length) await new Promise(r => setTimeout(r, ai.pause ?? 5000));
    const late = () => { ai.models = [...ai.models.filter(m => m !== model), model]; };
    let r; try { r = ai.kind === "gemini"
      ? await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model.trim()}:generateContent`, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": ai.key }, body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", maxOutputTokens: 24000, ...(quick ? { thinkingConfig: { thinkingLevel: "low" } } : {}) } }), signal: AbortSignal.timeout(80000) })
      : await fetch(ai.url, { method: "POST", headers: { "content-type": "application/json", ...ai.auth, "anthropic-version": "2023-06-01" }, body: JSON.stringify({ model, max_tokens: 12000, messages: [{ role: "user", content: prompt }] }), signal: AbortSignal.timeout(110000) }); } catch (e) { console.error("model", model, e.name); last = 504; late(); continue; }
    if (r.ok) {
      const d = await r.json(), text = ai.kind === "gemini" ? (d.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || "").join("") : d.content.filter(b => b.type === "text").map(b => b.text).join("");
      if (text) return text;
      last = 500; continue;
    }
    last = r.status; console.error("model", model, r.status, (await r.text()).slice(0, 400)); late();
    if (![404, 429, 500, 503].includes(r.status)) break;
  }
  throw new Error(last === 429 || last === 402 ? "This demo has used up its free research for now. Try again later. The eight guides still work." : "The research service didn't answer. Try again in a minute.");
}

/* ---------- opening pages ---------- */
const root = host => host.split(".").slice(/\.(co|com|org|net)\.[a-z]{2}$/.test(host) ? -3 : -2).join(".");
export function safe(u) {
  const s = E.https(u); if (!s) return "";
  const x = new URL(s), h = x.hostname;
  return x.port || !h.includes(".") || /^[\d.]+$/.test(h) || h.includes(":") || /\.(local|localhost|internal|lan|home|corp|test)$/.test(h) ? "" : x.href.replace(/#.*$/, "");
}
async function get(url, headers = {}) {
  for (let hop = 0; hop < 5; hop++) {
    const r = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(12000), headers: { "user-agent": "OAuthApprovalGuides/1.0 (reads public developer docs)", accept: "text/html,text/plain,text/markdown", ...headers } });
    if (r.status >= 300 && r.status < 400) { const to = safe(new URL(r.headers.get("location") || "", url).href); if (!to) return null; url = to; continue; }
    if (!r.ok || !/text|json|xml/.test(r.headers.get("content-type") || "")) return null;
    return { url, body: (await r.text()).slice(0, 1500000) };
  }
  return null;
}
const decode = s => s.replace(/&nbsp;|&#160;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;|&#x27;|&rsquo;|&apos;/gi, "'").replace(/&amp;/g, "&");
export function readable(body, url) {
  const links = [], add = (href, t) => { try { const u = safe(new URL(decode(href), url).href); if (u) links.push({ u, t: decode(t.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim().slice(0, 90) }); } catch {} };
  for (const m of body.matchAll(/<a\b[^>]*?href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) add(m[1], m[2]);
  for (const m of body.matchAll(/\[([^\]\n]{2,120})\]\((https?:[^)\s]+)\)/g)) add(m[2], m[1]);
  const title = decode((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(body)?.[1] || /^#\s+(.+)$/m.exec(body)?.[1] || "").replace(/\s+/g, " ").trim()).slice(0, 110);
  const text = decode(body.replace(/<(script|style|svg|noscript|template)\b[\s\S]*?<\/\1>/gi, " ").replace(/<\/(p|li|h\d|tr|div|section)>|<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, " ")).replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
  return { title, text, links };
}
const KEY = /oauth|redirect|callback|scope|permission|review|approv|verif|submit|submission|publish|listing|marketplace|app ?store|install|limit|quota|business days|weeks|audit|security|admin|consent|partner|sandbox|production|privacy|data cent/gi;
/* Long pages are cut to the parts about approval. */
export function focus(text, max = 12000) {
  if (text.length <= max) return text;
  const bits = text.match(/[\s\S]{1,700}(?=\n|$)|[\s\S]{1,700}/g) || [], ranked = bits.map((b, i) => ({ b, i, n: (b.match(KEY) || []).length + (i < 2 ? 3 : 0) })).sort((a, b) => b.n - a.n);
  const keep = []; let size = 0; for (const x of ranked) { if (size + x.b.length > max) break; keep.push(x); size += x.b.length; }
  return keep.sort((a, b) => a.i - b.i).map(x => x.b.trim()).join("\n…\n");
}
async function open(url) {
  const u = safe(url); if (!u) return null;
  let r = null, p = null;
  try { r = await get(u); if (r) p = readable(r.body, r.url); } catch {}
  /* Some docs only appear after scripts run. A public reader returns their text. */
  if (!p || p.text.length < 700) { try { const j = await get("https://r.jina.ai/" + u, { "x-return-format": "markdown" }); if (j) { const q = readable(j.body, u); if (q.text.length > (p?.text.length || 300) && !/^(Title: )?.{0,80}(404|not found|access denied|just a moment)/i.test(q.text)) p = q; } } catch {} }
  return p && p.text.length > 300 ? { url: u, ...p } : null;
}

/* ---------- the agent ---------- */
export async function investigate(app, ai, say, { openPage = open, ask = think } = {}) {
  const pages = new Map(), tried = new Set();
  const visit = async list => { const fresh = [...new Set(list.map(safe).filter(Boolean))].filter(u => !tried.has(u)).slice(0, 9); await Promise.all(fresh.map(async u => { tried.add(u); const p = await openPage(u); if (p) pages.set(p.url, p); say({ t: "open", url: u, ok: !!p }); })); };
  say({ t: "step", n: 0 });
  const plan = E.parse(await ask(ai, E.planPages(app), true));
  if (plan.none) throw new Error(String(plan.reason || "I couldn't tell which app that is. Try its website.").slice(0, 200));
  const site = String(plan.site || "").replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "");
  await visit([...(Array.isArray(plan.urls) ? plan.urls : []).slice(0, 7), ...(site ? [`https://developers.${root(site)}/`, `https://docs.${root(site)}/llms.txt`] : [])]);
  if (!pages.size && site) await visit([`https://${site}/`, `https://www.${site}/developers`, `https://help.${root(site)}/`]);
  /* Only the provider's own links, best match first. The agent picks from these by number, so it can't invent an address. */
  const homes = new Set([site, ...[...pages.keys()].map(u => new URL(u).hostname)].filter(Boolean).map(root));
  const found = () => { const m = new Map(); for (const p of pages.values()) for (const l of p.links) { const x = new URL(l.u), n = new Set((l.u + " " + l.t).toLowerCase().match(KEY) || []).size; if (n && !tried.has(l.u) && !m.has(l.u) && homes.has(root(x.hostname)) && !/\/(de|fr|es|ja|jp|ko|zh|pt|it|nl|ru|tr|pl|sv|id|ar|vi|th)([-_][a-z]{2,4})?\//i.test(x.pathname) && !/\.(pdf|zip|png|jpe?g|svg|mp4)$/i.test(x.pathname)) m.set(l.u, { u: l.u, t: l.t, n }); } return [...m.values()].sort((a, b) => b.n - a.n); };
  const opened = () => [...pages.values()].map(p => ({ url: p.url, title: p.title }));
  for (let round = 0; round < 2 && pages.size < 14; round++) {
    const links = found().slice(0, 140); if (!links.length) break;
    const more = E.parse(await ask(ai, E.morePages(app, opened(), links), true));
    const pick = (Array.isArray(more.pick) ? more.pick : []).map(n => links[Number(n) - 1]?.u).filter(Boolean); if (!pick.length) break;
    await visit(pick);
  }
  if (!pages.size) throw new Error("None of this app's developer pages could be opened. Try its website address.");
  const read = [...pages.values()].slice(0, 20).map(p => ({ url: p.url, title: p.title, text: focus(p.text) }));
  say({ t: "step", n: 1 });
  const v = E.validate(E.parse(await ask(ai, E.research(app, read))), read.map(p => p.url), Object.fromEntries([...pages.values()].map(p => [p.url, p.text])));
  if (!v.guide) throw new Error(v.errors.join(" "));
  say({ t: "guide", guide: v.guide, notes: v.notes }); say({ t: "step", n: 2 });
  const list = E.claims(v.guide), cited = new Set(list.map(c => c.url));
  try { say({ t: "checks", checks: E.readChecks(E.parse(await ask(ai, E.recheck(list, read.filter(p => cited.has(p.url))))), list) }); }
  catch (e) { console.error("check", e.message); say({ t: "checks", checks: null }); }
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });
  const ai = access(req.headers["x-vercel-oidc-token"]);
  if (!ai) return res.status(503).json({ error: "Research isn't switched on for this server yet." });
  const app = E.cleanApp(req.body?.app); if (!app) return res.status(400).json({ error: "Type an app name or website." });
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (!allowed(ip)) return res.status(429).json({ error: "You've reached the hourly limit. Try again later." });
  res.writeHead(200, { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" });
  const say = o => res.write(JSON.stringify(o) + "\n");
  try { await investigate(app, ai, say); } catch (e) { console.error("run", app, e.message); say({ t: "error", message: e.message.slice(0, 300) }); }
  res.end();
}
