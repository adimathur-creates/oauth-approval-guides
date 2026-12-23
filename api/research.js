/* POST {step:"research", app} or {step:"check", list}. Returns {text, seen}.
   The prompt is built here, so nobody can use this as a free chatbot. */
import "../public/engine.js";
export const config = { maxDuration: 300 };
const E = globalThis.Engine, hits = new Map(), HOUR = 36e5;
/* Per server copy only. The real limit is the spending budget set on Vercel AI Gateway. */
const allowed = ip => { const now = Date.now(), h = (hits.get(ip) || []).filter(t => now - t < HOUR); if (h.length >= 12) return false; h.push(now); hits.set(ip, h); if (hits.size > 5000) hits.clear(); return true; };

/* On Vercel, every request carries a short-lived identity token that AI Gateway accepts, so there is no key to store.
   Elsewhere, set AI_GATEWAY_API_KEY or ANTHROPIC_API_KEY. */
export function access(oidc) {
  const E = process.env, gate = E.AI_GATEWAY_API_KEY || oidc || E.VERCEL_OIDC_TOKEN;
  if (E.ANTHROPIC_API_KEY) return { url: "https://api.anthropic.com/v1/messages", auth: { "x-api-key": E.ANTHROPIC_API_KEY }, model: E.RESEARCH_MODEL || "claude-sonnet-5-6" };
  if (gate) return { url: "https://ai-gateway.vercel.sh/v1/messages", auth: { authorization: `Bearer ${gate}` }, model: E.RESEARCH_MODEL || "anthropic/claude-sonnet-5.6" };
  return null;
}
export async function askClaude(prompt, { url, auth, model } = access()) {
  const messages = [{ role: "user", content: prompt }], seen = []; let text = "";
  for (let turn = 0; turn < 4; turn++) {
    const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json", ...auth, "anthropic-version": "2023-06-01" }, body: JSON.stringify({ model, max_tokens: 12000, messages, tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 10 }] }) });
    if (!r.ok) { if (r.status === 401 || r.status === 403) console.error("Check AI Gateway: it needs a card on file or a valid key."); console.error("research", model, r.status, (await r.text()).slice(0, 500)); throw new Error(r.status === 402 ? "The research budget for this demo is used up. The eight guides still work." : r.status === 429 ? "Too many requests right now. Try again in a minute." : "The research service is down. Try again later."); }
    const d = await r.json();
    for (const b of d.content) { if (b.type === "text") text += b.text; if (b.type === "web_search_tool_result" && Array.isArray(b.content)) b.content.forEach(x => x.url && seen.push(x.url)); }
    if (d.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: d.content });
  }
  return { text, seen: [...new Set(seen)] };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });
  const ai = access(req.headers["x-vercel-oidc-token"]);
  if (!ai) return res.status(503).json({ error: "Research isn't switched on for this server yet." });
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (!allowed(ip)) return res.status(429).json({ error: "You've reached the hourly limit. Try again later." });
  const b = req.body || {}; let prompt;
  if (b.step === "research") { const app = E.cleanApp(b.app); if (!app) return res.status(400).json({ error: "Type an app name or website." }); prompt = E.research(app); }
  else if (b.step === "check") {
    const list = (Array.isArray(b.list) ? b.list : []).slice(0, 10).map((c, i) => ({ id: i + 1, text: String(c?.text || "").slice(0, 900), url: E.https(c?.url) })).filter(c => c.text);
    if (!list.length) return res.status(400).json({ error: "There was nothing to check." }); prompt = E.recheck(list);
  } else return res.status(400).json({ error: "Unknown step." });
  try { res.status(200).json(await askClaude(prompt, ai)); } catch (e) { res.status(502).json({ error: e.message }); }
}
