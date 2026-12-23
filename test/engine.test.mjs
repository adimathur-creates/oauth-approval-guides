import test from "node:test"; import assert from "node:assert/strict";
import "../public/data.js"; import "../public/engine.js"; import handler, { access, investigate, safe, readable, focus } from "../api/research.js";
const E = Engine, T = new Date(2026, 11, 23), copy = o => JSON.parse(JSON.stringify(o)), slack = LIBRARY.find(g => g.id === "slack"), gmail = LIBRARY.find(g => g.id === "gmail");
test("library plus queue is 100 different apps", () => assert.equal(new Set([...LIBRARY.map(g => g.name), ...QUEUE]).size, 100));
test("every library guide passes the rules it sets for the agent", () => LIBRARY.forEach(g => { const v = E.validate(g); assert.deepEqual(v.errors, [], g.id); assert.ok(E.grade(v.guide, g.facts).every(f => f.hit), g.id); }));
test("Slack listing counts back 84 days", () => { const p = E.plan(slack.jobs[1], new Date(2027, 2, 31), T); assert.equal(p.total, 84); assert.equal(p.by.toDateString(), "Wed Jan 06 2027"); assert.equal(p.late, false); });
test("too late is called too late", () => assert.equal(E.plan(slack.jobs[1], new Date(2027, 0, 31), T).late, true));
test("an unpublished stage stays open, never zero days", () => assert.deepEqual(E.plan(gmail.jobs[1], new Date(2027, 2, 1), T).open, ["Security audit"]));
test("no sources means refused", () => assert.equal(E.validate({ ...copy(slack), sources: [] }).guide, null));
test("no blockers means refused", () => assert.equal(E.validate({ ...copy(slack), blockers: [] }).guide, null));
test("unknown approver means refused", () => { const g = copy(slack); g.jobs[0].kind = "magic"; assert.equal(E.validate(g).guide, null); });
test("a wait without a source is removed", () => { const g = copy(slack); g.jobs[0].stages[0].s = "nope"; const v = E.validate(g); assert.equal(v.guide.jobs[0].stages[0].hi, undefined); assert.match(v.notes.join(), /removed/); });
test("links the search never returned are marked", () => { const v = E.validate(copy(slack), [slack.sources[0].u]); assert.equal(v.guide.sources[0].found, true); assert.equal(v.guide.sources[1].found, false); });
test("http and script links are dropped", () => { assert.equal(E.https("javascript:alert(1)"), ""); assert.equal(E.https("http://a.com"), ""); });
test("odd input doesn't crash", () => { for (const x of [null, 1, "x", [], {}, { jobs: [null, 1], sources: "a", steps: {} }]) assert.equal(E.validate(x).guide, null); assert.throws(() => E.parse("no guide")); });
test("a guide survives being packed into a link", async () => assert.deepEqual(await E.unpack(await E.pack({ guide: slack })), { guide: copy(slack) }));
const fakePages = { "https://acme.com/oauth": "Create an OAuth app. App review takes up to 10 business days. You need a privacy policy.", "https://acme.com/review": "App review checks your privacy policy." };
const answers = { plan: { name: "Acme", site: "acme.com", urls: ["https://acme.com/oauth", "https://acme.com/gone"] }, more: { pick: [1, 99] }, checks: { checks: [{ id: 1, verdict: "supported" }] },
  guide: { name: "Acme", site: "acme.com", summary: "s", jobs: [{ id: "a", label: "Read", asks: "read", kind: "review", first: { when: "Same day", limit: "", s: "p1" }, stages: [{ t: "Review", lo: 0, hi: 10, u: "bd", s: "p1" }, { t: "Audit", lo: 1, hi: 6, u: "wk", s: "p1" }], note: "n", s: "p1" }], split: { agent: ["x"], you: ["y"] }, steps: [1, 2, 3].map(n => ({ t: "Step " + n, d: "d", who: "You", min: [1, 2], s: "p1" })), blockers: [{ q: "q", why: "w", do: "d", s: "p1" }], unknown: [] } };
const fakeAsk = async (ai, p) => JSON.stringify(p.startsWith("Someone") ? answers.plan : p.startsWith("You are researching") ? answers.more : p.startsWith("You are checking") ? answers.checks : answers.guide);
test("agent: opens pages, keeps a wait that is on the page and deletes one that isn't", async () => {
  const log = []; await investigate("Acme", {}, m => log.push(m), { ask: fakeAsk, openPage: async u => fakePages[u] ? { url: u, title: "Docs", text: fakePages[u], links: [{ u: "https://acme.com/review", t: "App review" }, { u: "https://other.com/oauth", t: "OAuth review" }] } : null });
  assert.equal(log.filter(m => m.t === "open" && m.ok).length, 2); assert.ok(!log.some(m => /other\.com/.test(m.url || "")), "stays on the provider's own site");
  const g = log.find(m => m.t === "guide"); assert.equal(g.guide.jobs[0].stages[0].hi, 10); assert.equal(g.guide.jobs[0].stages[1].hi, undefined); assert.match(g.notes.join(), /couldn't be found on the page/); assert.ok(log.find(m => m.t === "checks").checks.length);
});
test("waiting times are matched in digits and words", () => { assert.ok(E.onPage({ hi: 6, u: "wk" }, "It can take four to six weeks.")); assert.ok(E.onPage({ hi: 10, u: "bd" }, "within 10 working days")); assert.ok(!E.onPage({ hi: 6, u: "wk" }, "We reply in 16 weeks or 6 days")); assert.ok(!E.onPage({ hi: 10, u: "bd" }, "Up to 10 weeks.")); });
test("agent: a refused draft gets one repair, and code attaches the sources", async () => {
  let n = 0; const log = [], ask = async (ai, p) => p.startsWith("You research") && !n++ ? JSON.stringify({ ...answers.guide, blockers: [] }) : fakeAsk(ai, p);
  await investigate("Acme", {}, m => log.push(m), { ask, openPage: async u => fakePages[u] ? { url: u, title: "Docs", text: fakePages[u], links: [] } : null });
  const g = log.find(m => m.t === "guide").guide; assert.equal(n, 2); assert.equal(g.sources[0].u, "https://acme.com/oauth"); assert.equal(g.jobs[0].s, "p1");
  await assert.rejects(investigate("Acme", {}, () => {}, { ask: async (ai, p) => p.startsWith("You research") ? '{"name":"Acme"}' : fakeAsk(ai, p), openPage: async u => fakePages[u] ? { url: u, title: "Docs", text: fakePages[u], links: [] } : null }), /broke our rules twice/);
});
test("hours stay hours", () => { const p = "The review usually takes 24-48 hours."; assert.ok(E.onPage({ hi: 48, u: "h" }, p)); assert.ok(!E.onPage({ hi: 48, u: "d" }, p)); assert.equal(E.say({ lo: 24, hi: 48, u: "h" }), "24 to 48 hours"); assert.equal(E.days({ hi: 48, u: "h" }), 2); });
test("long text never stops inside a word", () => { const g = E.validate({ ...answers.guide, sources: [{ id: "p1", t: "Docs", u: "https://acme.com/oauth" }], summary: "Joining the partner programme matters here a lot. " + "Something ".repeat(60) }).guide; assert.match(g.summary, /[a-z.]…?$/); assert.ok(/(Something…|lot\.)$/.test(g.summary), g.summary); });
test("only public https pages can be opened", () => { for (const u of ["http://a.com", "https://127.0.0.1/", "https://localhost/", "https://a.internal/", "https://a.com:8443/", "https://[::1]/", "file:///etc/passwd", "https://u:p@a.com/"]) assert.equal(safe(u), "", u); assert.equal(safe("https://a.com/x#y"), "https://a.com/x"); });
test("pages are read without scripts, and long ones keep the approval parts", () => { const r = readable('<title>T &amp; U</title><script>bad()</script><p>Hello</p><a href="/review">App <b>review</b></a>', "https://a.com/d"); assert.equal(r.title, "T & U"); assert.ok(!r.text.includes("bad")); assert.equal(r.links[0].u, "https://a.com/review"); assert.equal(r.links[0].t, "App review"); const t = focus("filler words here.\n".repeat(3000) + "App review takes 3 weeks.\n" + "more filler.\n".repeat(3000)); assert.ok(t.length < 13000 && t.includes("3 weeks")); });
test("server: which model, bad input and limit", async () => {
  const save = { ...process.env }; for (const k of ["GEMINI_API_KEY", "ANTHROPIC_API_KEY", "AI_GATEWAY_API_KEY", "VERCEL_OIDC_TOKEN"]) delete process.env[k];
  const call = async (body, method = "POST", ip = "1") => { let c, out = ""; await handler({ method, headers: { "x-forwarded-for": ip }, body }, { status(x) { c = x; return this; }, json(x) { out = JSON.stringify(x); }, writeHead(x) { c = x; }, write(x) { out += x; }, end() {} }); return [c, out]; };
  assert.equal((await call({ app: "Zoho" }))[0], 503); assert.equal(access("tok").auth.authorization, "Bearer tok");
  process.env.GEMINI_API_KEY = "k"; assert.equal(access("tok").kind, "gemini"); const real = fetch; let used = 0;
  globalThis.fetch = async () => { used++; return new Response("{}", { status: 429 }); };
  const [c, o] = await call({ app: "Zoho" }); assert.equal(c, 200); assert.match(o, /used up its free research/); assert.equal(used, 5);
  assert.equal((await call({ app: "" }))[0], 400); assert.equal((await call({}, "GET"))[0], 405); let last; for (let i = 0; i < 9; i++) last = (await call({ app: "Zoho" }, "POST", "9"))[0]; assert.equal(last, 429); globalThis.fetch = real; Object.assign(process.env, save);
});
test("the score can fail: one app's guide does badly on another app's facts", () => { for (const a of LIBRARY) for (const b of LIBRARY) if (a !== b) { const n = E.grade(E.validate(copy(a)).guide, b.facts).filter(f => f.hit).length; assert.ok(n < b.facts.length, `${a.id} scores full marks on ${b.id}`); } });
test("difficulty follows one rule", () => { const l = Object.fromEntries(LIBRARY.flatMap(g => g.jobs.map(j => [g.id + j.id, E.level(j)]))); assert.equal(l.notionuse, "Easy"); assert.equal(l.gmailsend, "Medium"); assert.equal(l.gmailread, "Hard"); assert.equal(l.slackpost, "Hard"); assert.equal(l.linkedindata, "Hard"); });
test("every check points at a real guide, and claims that changed have a source", () => CHECKS.forEach(c => { assert.ok(LIBRARY.some(g => g.id === c.app)); assert.ok(["Not verified", "Tested"].includes(c.v) || E.https(c.u)); }));
test("every guide has a split, an attempt and a working brief", () => LIBRARY.forEach(g => { assert.ok(g.split.agent.length && g.split.you.length && g.tried.length); g.jobs.forEach(j => assert.ok(E.brief(g, j).length > 600)); }));
