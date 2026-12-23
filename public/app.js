{
const E = Engine, main = document.getElementById("main"), LIB = LIBRARY, SAMPLE = "claude" in window;
const h = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const PAGE_URL = SAMPLE ? "https://claude.ai/artifact/M5SE3RPA64hNmJoh1mb2jn" : "";
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem("oag:" + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem("oag:" + k, JSON.stringify(v)); } catch {} } };
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const from = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ""); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
const nice = (d, y) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(y || d.getFullYear() !== today().getFullYear() ? { year: "numeric" } : {}) });
const hrs = ([a, b]) => { const H = n => Math.round(n / 30) / 2, u = n => H(n) === 1 ? "hour" : "hours"; if (!b) return "Not estimated"; if (a === b) return b <= 60 ? `About ${b} minutes` : `About ${H(b)} ${u(b)}`; return b <= 60 ? `${a} to ${b} minutes` : a < 60 ? `${a} minutes to ${H(b)} ${u(b)}` : `${H(a)} to ${H(b)} hours`; };
const S = { launch: "", kind: "", q: "", app: "", run: null, drafts: store.get("drafts", {}), db: null, ai: undefined };
{ const l = from(store.get("launch", "")); S.launch = iso(l && l > today() ? l : E.addDays(today(), 70)); }
const src = (g, id) => { const s = g.sources.find(x => x.id === id); return s ? ` <a class="src" target="_blank" rel="noopener" href="${h(s.u)}" title="${h(s.t)}">source</a>` : ""; };
const launch = () => from(S.launch) || E.addDays(today(), 70);

/* ---------- home ---------- */
const SPAN = 98;
function verdict(j, p) {
  if (j.kind === "partner") return ["Don't promise a date", "LinkedIn decides, no published time".replace("LinkedIn", "The provider")];
  if (!j.stages.length) return ["Ready the same day", ""];
  if (!p.total) return [j.kind === "admin" ? "Up to each customer" : "No published time", p.open[0] || ""];
  if (p.late) return ["Too late for approval", `Needed by ${nice(p.by)}`];
  if (p.open.length) return [`Before ${nice(p.by)}`, p.open.length > 1 ? `Add time for ${p.open.length} stages that have no published time` : `Add time for the ${p.open[0].toLowerCase()}. None is published`];
  return [`Submit by ${nice(p.by)}`, p.left === 0 ? "That's today" : `${p.left} ${p.left === 1 ? "day" : "days"} left`];
}
function rowHTML(g, j) {
  const p = E.plan(j, launch(), today()), w = Math.min(91, p.total / SPAN * 100), [a, b] = verdict(j, p), nowAt = E.gap(today(), launch()) / SPAN * 100;
  const late = p.late ? " late" : "";
  const pic = !j.stages.length ? `<i class="dot"></i>` : `${p.total ? `<i class="bar${late}" style="width:${w}%"></i>` : ""}${p.open.length ? `<i class="open${late}" style="right:${w}%"></i>` : ""}`;
  return `<a class="row" href="#${h(g.id)}--${h(j.id)}"><span>${h(j.label)}<small>${E.level(j)}. ${h(E.KINDS[j.kind])}</small></span><span class="track" aria-hidden="true">${nowAt < 100 ? `<i class="now" style="right:${nowAt}%"></i>` : ""}${pic}</span><span class="${late ? "late-t" : ""}">${h(a)}<small>${h(b)}</small></span></a>`;
}
function chart() {
  const q = S.q.toLowerCase().trim(), box = document.getElementById("chart"); if (!box) return;
  const apps = LIB.map(g => [g, g.jobs.filter(j => (!S.kind || j.kind === S.kind) && (!q || (g.name + " " + g.site + " " + j.label + " " + j.asks).toLowerCase().includes(q)))]).filter(x => x[1].length);
  const nowAt = E.gap(today(), launch()) / SPAN * 100;
  box.innerHTML = apps.length ? `<div class="axis"><span></span><div><span></span><em>${[12, 8, 4].filter(n => Math.abs(n * 700 / SPAN - nowAt) > 14).map(n => `<i style="left:${100 - n * 700 / SPAN}%">${n} weeks before</i>`).join("")}${nowAt < 97 && nowAt > 14 ? `<i style="left:${100 - nowAt}%;color:#fff">Today</i>` : ""}<i style="left:auto;right:0;transform:none;color:#fff">Launch</i></em><span></span></div></div><div class="chart">${apps.map(([g, js]) => `<div class="app"><b>${h(g.name)}</b><div>${js.map(j => rowHTML(g, j)).join("")}</div></div>`).join("")}</div>` : `<p class="lead">No guide for that yet. <a href="#new" data-app="${h(S.q)}">Research ${h(S.q || "a new app")} now</a></p>`;
}
function home() {
  const drafts = Object.values(S.drafts);
  main.innerHTML = `<div class="band sea"><div class="in"><h1 tabindex="-1">Will your users be able to connect by launch day?</h1>
<p class="lead">What your agent asks for decides how long approval takes. Sending from Gmail means about three weeks of review. Reading it means more than six, plus a security audit. Pick your launch date to see when each app has to be submitted.</p>
<div class="ctl"><label>Launch date<input type="date" id="launch" value="${S.launch}" min="${iso(today())}"></label><label>Who has to approve<select id="kind"><option value="">Anyone</option>${Object.entries(E.KINDS).map(([k, v]) => `<option value="${k}"${S.kind === k ? " selected" : ""}>${h(v)}</option>`).join("")}</select></label><label class="grow">Find an app<input type="search" id="q" value="${h(S.q)}" placeholder="Slack, calendar, history"></label></div>
<div id="chart"></div>
<div class="key"><span><i class="bar"></i>Longest time the provider publishes</span><span><i class="open"></i>No published time</span><span><i class="dot" style="width:12px"></i>Nothing to wait for</span></div>
<p class="small" style="margin-top:14px">Dates are for using your own OAuth app. They count back from the provider's longest published time, not an average. Composio has a managed app for all eight, so start there if its name on the consent screen, its permissions and its shared limits work for you.</p></div></div>
<div class="band lite" style="padding-bottom:0"><div class="in"><h2>Three things that sound the same</h2><div class="trio"><div><h3>OAuth app</h3><p>Your product's registration with Slack or Google. One per provider. This is the part that gets reviewed.</p></div><div><h3>Auth config</h3><p>Where Composio keeps that app's ID, secret and permissions. Use Composio's own app or yours.</p></div><div><h3>Connected account</h3><p>One user saying yes. If the app isn't approved, this is where they see the warning or get blocked.</p></div></div></div></div>
<div class="band lite"><div class="in two"><div><h2>Your app isn't here?</h2><p>Type its name or website. An agent searches the provider's own pages, writes the guide, then a second pass tries to prove the first one wrong.</p>${askHTML()}</div>
<div><h2>Eight ready, 92 to go</h2><p>These are names only. Nobody has checked them. Pick one to research it now.</p><details><summary>Show the 92</summary><div class="chips">${QUEUE.map(q => `<button data-app="${h(q)}">${h(q)}</button>`).join("")}</div></details>${drafts.length ? `<h3 style="margin-top:20px">Researched live</h3><div class="chips">${drafts.map(d => `<button data-open="${h(d.guide.id)}">${h(d.guide.name)}</button>`).join("")}</div>` : ""}</div></div></div>`;
  chart();
}
const askHTML = (v = "") => `<form class="ask" data-ask><input id="app" name="app" maxlength="80" required placeholder="Zoho, or linear.app" aria-label="App name or website" value="${h(v)}"><button class="go">Research it</button></form>`;

/* ---------- one guide ---------- */
function guide(g, jobId, o = {}) {
  const j = g.jobs.find(x => x.id === jobId) || g.jobs[0], p = E.plan(j, launch(), today()), steps = E.stepsFor(g, j), done = store.get("done:" + g.id, {});
  const lib = LIB.includes(g), [a, b] = verdict(j, p), bad = (o.checks || []).filter(c => c.verdict === "contradicted");
  const wide = j.stages.reduce((n, s) => n + (E.days(s) || p.total * .15 || 10), 0);
  main.innerHTML = `<div class="band sea"><div class="in"><h1 tabindex="-1">${h(g.name)}</h1><p class="lead">${h(g.summary)}</p>
<h2 style="font-size:20px;font-weight:600;margin:24px 0 0">What does your agent need to do?</h2><div class="jobs">${g.jobs.map(x => `<button data-job="${h(x.id)}" aria-pressed="${x === j}">${h(x.label)}</button>`).join("")}</div>
<div class="ctl" style="margin:8px 0 16px"><label>Launch date<input type="date" id="launch" value="${S.launch}" min="${iso(today())}"></label><p class="small" style="margin:0 0 10px">Asks for: <code>${h(j.asks)}</code></p></div>
<p class="lead" style="margin:0 0 14px;color:#fff"><b>${E.level(j)}.</b> ${h((!lib && j.kind === "none" ? "The pages it read don't mention any approval." : E.why(j)))}</p><div class="ans"><div><div class="k">First user outside your company can connect</div><div class="v">${h(j.first.when)}</div><p>${h(j.first.limit)}${src(g, j.first.s)}</p></div><div><div class="k">Fully approved for launch on ${nice(launch())}</div><div class="v${p.late ? " late-t" : ""}">${h(a)}</div><p>${h(b)}${b ? ". " : ""}${h(j.note)}${src(g, j.s)}</p></div><div><div class="k">Your own work</div><div class="v">${hrs(E.work(g, j))}</div><p>${lib ? "My estimate, not the provider's" : "The agent's estimate"}. It leaves out waiting, building your product and fixing what a review finds.</p></div></div>
${j.stages.length ? `<div class="stages" aria-hidden="true">${j.stages.map(s => `<i class="${E.known(s) ? "" : "u"}" style="width:${(E.days(s) || p.total * .15 || 10) / wide * 100}%"></i>`).join("")}</div><ul class="stl">${p.rows.map(s => `<li><b>${h(s.t)}</b><span>${h(E.say(s))}${src(g, s.s)}</span><span>${E.known(s) ? (p.late || p.open.length ? "" : `Done by ${nice(s.to)}`) : "Ask, then add your own buffer"}</span></li>`).join("")}</ul>` : ""}
${p.late ? `<p style="margin:18px 0 0">You can't get full approval by ${nice(launch())} on the provider's longest times. The earliest safe date is <b>${nice(E.addDays(today(), p.total))}</b>${p.open.length ? ", plus the stage with no published time" : ""}. To keep your date, launch with the limits in the first column.</p>` : ""}
<div class="acts"><button data-copy="md">Copy guide</button><button data-copy="link">Copy link</button>${g.split?.agent.length ? `<button class="go" data-copy="brief">Copy brief for your agent</button>` : ""}</div><p class="say" id="say" role="status"></p></div></div>
${o.top || ""}
${g.split?.agent.length ? `<div class="band" style="padding-bottom:0"><div class="in two"><div><h2>An agent can do this</h2><ul class="plain">${g.split.agent.map(x => `<li>${h(x)}</li>`).join("")}</ul></div><div><h2>This needs you</h2><ul class="plain">${g.split.you.map(x => `<li>${h(x)}</li>`).join("")}</ul></div></div></div>` : ""}
${lib && g.id === "slack" ? slackBox(g, j) : ""}
<div class="band"><div class="in"><h2>Do this, in order</h2>${lib ? `<p class="small">${g.id === "github" ? "We registered a real test app with these steps. We haven't completed a user connection." : "Read from the docs. No app has been created with these steps yet."} For every click, use <a target="_blank" rel="noopener" href="${h(g.setup)}">Composio's setup guides</a>. This page covers the approval.</p>` : ""}<ol class="steps">${steps.map(s => { const k = s.t; return `<li class="${done[k] ? "done" : ""}"><input type="checkbox" aria-label="Done: ${h(s.t)}" data-done="${h(k)}"${done[k] ? " checked" : ""}><div><h3>${h(s.t)}</h3><p>${h(s.d)}${src(g, s.s)}</p></div><div class="who"><b>${h(s.who)}</b>${s.min[1] ? `<br><span class="small">${s.min[0] === s.min[1] ? s.min[0] + " min" : hrs(s.min).replace(/minutes/g, "min")}</span>` : ""}</div></li>`; }).join("")}</ol></div></div>
<div class="band" style="padding-top:0"><div class="in two"><div><h2>If you get stuck</h2><div class="stuck">${g.blockers.map((b, i) => `<details${i ? "" : " open"}><summary>${h(b.q)}</summary><div><p>${h(b.why)}${src(g, b.s)}</p><p><b>Do this:</b> ${h(b.do)}</p></div></details>`).join("")}</div></div>
${g.message ? `<div><h2>Ready to send</h2><div class="msg"><h3>${h(g.message.to)}</h3><pre>${h(g.message.text)}</pre><button data-copy="msg">Copy message</button></div></div>` : ""}</div></div>
<div class="band" style="padding-top:0"><div class="in two"><div><h2>Not confirmed</h2>${g.unknown.length ? `<ul class="plain">${g.unknown.map(x => `<li>${h(x)}</li>`).join("")}</ul>` : "<p>The guide lists nothing open.</p>"}</div><div><h2>Sources</h2><ul class="plain">${g.sources.map(s => `<li><a target="_blank" rel="noopener" href="${h(s.u)}">${h(s.t)}</a>${s.seen ? `<br><span class="small">Copy read ${h(s.seen)}</span>` : s.found === false ? `<br><span class="small">The agent didn't open this one. Open it before you trust it.</span>` : ""}</li>`).join("")}</ul></div></div>
${g.tried?.length ? `<div class="in" style="margin-top:36px"><h2>What we tried ourselves</h2><ul class="chk">${g.tried.map(x => `<li style="grid-template-columns:minmax(0,1fr) minmax(0,1.3fr)"><b>${h(x.t)}</b><div>${h(x.r)}</div></li>`).join("")}</ul><p class="small" style="margin-top:12px">Tried on 23 Dec 2026. <a href="#evidence">See everything that was checked</a></p></div>` : ""}${lib ? `<div class="in" style="margin-top:36px"><h2>Test the generator on ${h(g.name)}</h2><p>The agent researches it from nothing, without seeing this page. Then we count how many of the ${g.facts.length} key facts in this guide it found.</p><button data-test="${h(g.id)}">Run the test</button></div>` : ""}</div>`;
  view = { g, j, checks: o.checks };
}
let view = null;
const SCOPES = { post: ["chat:write"], history: ["channels:history"], custom: ["channels:history"] };
const slackBox = (g, j) => `<div class="band" style="padding-bottom:0"><div class="in"><div class="msg"><h2>Skip the typing in Slack</h2><p>This opens Slack's create-app page with the name, redirect address and permission filled in. You sign in, check it and press Create.</p><div class="ask" style="margin-bottom:10px"><input id="sname" maxlength="35" aria-label="Your app's name" placeholder="Your app's name" value="${h(store.get("sname", ""))}"><input id="sredir" aria-label="Redirect address from your Composio auth config" placeholder="Redirect address from your auth config" value="${h(store.get("sredir", ""))}"></div><button data-slack="${h(j.id)}">Make the link</button><p class="say" id="slackout" role="status"></p><p class="small">Asks for <code>${SCOPES[j.id].join(", ")}</code> only, as a bot permission. Add anything else your auth config lists, because the two have to match.</p></div></div></div>`;
function evidence() {
  const n = v => CHECKS.filter(c => c.v === v).length, name = id => LIB.find(g => g.id === id).name, walls = LIB.flatMap(g => g.tried.map(x => ({ ...x, a: g.name })));
  main.innerHTML = `<div class="band sea"><div class="in"><h1 tabindex="-1">What was checked, and what it changed</h1><p class="lead">Checking the first draft against the sources corrected ${n("Corrected")} claims and added ${n("Added")} blockers it had missed. ${n("Not verified")} questions are still open.</p></div></div>
<div class="band"><div class="in"><h2>Claims checked against sources</h2><ul class="chk">${CHECKS.map(c => `<li><b class="${c.v === "Not verified" ? "no" : ""}">${h(c.v)}</b><div><b>${h(name(c.app))}.</b> ${c.was ? `Before: ${h(c.was)} ` : ""}${c.was ? "<b>Now:</b> " : ""}${h(c.now)}${c.u ? ` <a class="src" target="_blank" rel="noopener" href="${h(c.u)}">source</a>` : ""}</div></li>`).join("")}</ul></div></div>
<div class="band" style="padding-top:0"><div class="in"><h2>What live runs taught us</h2><p>On 24 December 2026 we ran the agent on the public site and fixed what it got wrong.</p><ul class="chk">
<li><b>Slack</b><div>In the blind test it found 1 of our 5 key facts. Slack had moved its docs to a new web address, and the agent only trusted the old one. After the fix it found 4 of 5.</div></li>
<li><b>Slack</b><div>It also found a rule our own guide had missed: submit too early and you can't try again for 30 days. We checked it and added it.</div></li>
<li><b>Zoho</b><div>The first draft said a review takes 24 to 48 days. The page says hours. The second check caught it. The guide format had no way to write hours, so the agent had used days. Now it does.</div></li>
<li><b>Zoom</b><div>In one run only 1 of 12 claims held up, partly because the agent trusted old forum threads. It no longer uses forums, and it now fixes what the second check finds. In <a href="#zoom">the saved run</a>, 7 of 14 claims were questioned, then all 14 held up.</div></li>
<li><b class="no">Still wrong</b><div>Zoom's blog says 5 business days. Zoom's team <a class="src" target="_blank" rel="noopener" href="https://devforum.zoom.us/t/marketplace-app-review-update-current-response-times-and-what-were-doing-about-it/148842">said on its forum</a> this month that it's about 10 days, and about 10 more for security. Skipping forums means the agent misses that.</div></li>
</ul></div></div>
<div class="band" style="padding-top:0"><div class="in"><h2>Setup attempts</h2><p>An agent opened each provider's setup page with nobody signed in, to see how far it could get alone. Seven of eight stopped at sign-in, and HubSpot gave no clear result. Then a person signed in to GitHub, and the agent read the real form and registered a test app. That one attempt found a setting with a deadline, a domain users will see, and an old address that fails.</p><ul class="chk">${walls.map(x => `<li><b>${h(x.a)}</b><div>${h(x.t)}.<br><span class="small">${h(x.r)}</span></div></li>`).join("")}</ul></div></div>
<div class="band" style="padding-top:0"><div class="in two"><div><h2>What the sources support</h2><p>Review stages, waiting times, limits and entry rules. Each one links to the page it came from, with the date of the copy that was read.</p></div><div><h2>What is only our judgment</h2><p>Minutes of work, the order of the steps, what an agent can do, and the difficulty label. The label follows one rule: easy if nobody approves it, medium if someone does, hard if it takes more than six weeks, an audit or a partnership.</p></div></div></div>`;
}

/* ---------- live research ---------- */
async function ask(prompt, step, body, signal, onText) {
  if (SAMPLE && !S.ai) throw { code: "sampling_disabled" };
  if (S.ai && !(await S.ai.limits().catch(() => null))?.webSearch) throw { code: "nosearch" };
  if (S.ai) { const r = await S.ai(prompt, { webSearch: true, cache: false, signal, onText }); return { text: r.text, seen: (r.sources || []).map(s => s.url) }; }
}
/* On the public site, our server opens the pages and streams what it is doing. */
async function live(app, r) {
  const q = await fetch("api/research", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ app }), signal: r.ctl.signal });
  if (!q.ok) throw { code: "server", message: (await q.json().catch(() => ({}))).error || "The research server didn't answer." };
  const rd = q.body.getReader(), dec = new TextDecoder(), out = {}; let buf = "";
  const eat = line => {
    if (!line.trim()) return; const m = JSON.parse(line);
    if (m.t === "open") { r.pages.push(m); pagesOut(); }
    else if (m.t === "step") { if (m.n === 1) tell(0, `Opened ${r.pages.filter(p => p.ok).length} pages.`); r.at = m.n; r.since = Date.now(); draw(); pagesOut(); }
    else if (m.t === "guide") { const v = E.validate(m.guide); if (!v.guide) throw { code: "bad", message: v.errors.join(" ") }; out.guide = v.guide; out.notes = m.notes.map(String); tell(1, out.notes.length ? out.notes.join(" ") : v.guide.jobs.some(j => j.stages.some(E.known)) ? "Every waiting time was found on the page it cites." : "The pages gave no waiting times, so the guide has none."); }
    else if (m.t === "fix") { r.fix = `${m.n} of ${m.of} claims need work. Fixing them. `; tell(2, r.fix); }
    else if (m.t === "checks") out.checks = m.checks && E.readChecks({ checks: m.checks }, E.claims(out.guide));
    else if (m.t === "error") throw { code: "server", message: m.message };
  };
  for (;;) { const { value, done } = await rd.read(); buf += dec.decode(value || new Uint8Array(), { stream: !done }); const L = buf.split("\n"); buf = done ? "" : L.pop(); L.forEach(eat); if (done) break; }
  if (!out.guide) throw { code: "server", message: "The research stopped part way. Try again." };
  return out;
}
const pagesOut = () => { const el = document.getElementById("pages"); if (el) el.innerHTML = S.run.pages.filter(p => p.ok).map(p => `<li>${h(p.url.replace(/^https:\/\/(www\.)?/, "").slice(0, 90))}</li>`).join("") + (n => n ? `<li>${n} ${n === 1 ? "address" : "addresses"} didn't open</li>` : "")(S.run.pages.filter(p => !p.ok).length); };
const WORDS = { not_granted: "You said no to using Claude here, so the research can't run. Reload the page to be asked again.", rate_limited: "Claude's usage limit was reached. Wait a while, then try again.", session_expired: "Sign in to Claude again, then retry.", refused: "Claude wouldn't research that name. Try the app's website instead.", sampling_disabled: "Claude isn't available in this view. Open the page on claude.ai, signed in, and try again.", nosearch: "Web search isn't available in this view, and a guide written from memory isn't safe to use. Open the page on claude.ai and try again." };
const STEPS = SAMPLE ? ["Search the provider's own pages", "Check the guide against our rules", "Try to prove it wrong"] : ["Open the provider's own pages", "Write the guide and check every waiting time", "Try to prove it wrong, then fix it"];
function runHTML() {
  const r = S.run;
  return `<div class="band"><div class="in"><h1 tabindex="-1">${r.test ? "Testing on " : "Researching "}${h(r.app)}</h1><p>This takes a few minutes. Keep this page open.</p><ol class="run">${STEPS.map((s, i) => `<li class="${i < r.at ? "ok" : i === r.at ? (r.err ? "bad" : "on") : "wait"}"><i></i><div><b>${s}</b><div class="small" id="run${i}">${h(r.say[i] || "")}</div>${i ? "" : `<ul id="pages" class="pages"></ul>`}</div></li>`).join("")}</ol>${r.err ? `<div class="flag"><p><b>No guide this time.</b> ${h(r.err)}</p></div>${askHTML(r.app)}` : `<button data-stop>Stop</button>`}</div></div>`;
}
const draw = () => { if (S.run && location.hash === "#new") { main.innerHTML = runHTML(); lite(); pagesOut(); } };
const tell = (i, t) => { if (!S.run) return; S.run.say[i] = t; const el = document.getElementById("run" + i); if (el) el.textContent = t; };
async function start(app, test) {
  app = E.cleanApp(app); if (!app || (S.run && !S.run.err)) return;
  if (S.ai === undefined) await ready;
  const ctl = new AbortController(), r = S.run = { app, test, at: 0, say: [], pages: [], ctl }, t0 = Date.now();
  const tick = setInterval(() => { if (S.run === r && !r.err && (!SAMPLE || r.at !== 1)) tell(r.at, `${!SAMPLE ? (r.at === 2 && r.fix) || "" : r.words ? "Writing the answer. " : "Searching. "}${Math.round((Date.now() - r.since) / 1000)} seconds so far.`); }, 1000);
  r.since = t0; if (location.hash !== "#new") location.hash = "#new"; else draw(); window.scrollTo(0, 0);
  try {
    let v, checks = null, note = "";
    if (!SAMPLE) { const o = await live(app, r); v = { guide: o.guide, notes: o.notes }; checks = o.checks || null; if (!checks) note = "The second check didn't finish, so treat this as a first draft."; }
    else {
    const one = await ask(E.research(app), "research", { app }, ctl.signal, () => { r.words = true; });
    tell(0, one.seen?.length ? `Read results from ${one.seen.length} pages.` : "Done. The search returned no list of pages, so check the links yourself."); r.at = 1; draw();
    v = E.validate(E.parse(one.text), one.seen);
    if (!v.guide) throw { code: "bad", message: v.errors.join(" ") };
    tell(1, v.notes.length ? v.notes.join(" ") : "Every wait, step and blocker has a source."); r.at = 2; r.words = false; r.since = Date.now(); draw();
    const list = E.claims(v.guide);
    try { const two = await ask(E.recheck(list), "check", { list }, ctl.signal, () => { r.words = true; }); checks = E.readChecks(E.parse(two.text), list); }
    catch (e) { if (e?.code === "cancelled" || e?.name === "AbortError") throw e; note = "The second check didn't finish, so treat this as a first draft."; }
    }
    const d = { guide: v.guide, checks, notes: [...v.notes, ...(note ? [note] : [])], at: iso(today()), secs: Math.round((Date.now() - t0) / 1000) };
    clearInterval(tick); S.run = null;
    if (test) { S.test = { ...d, of: test }; location.hash = "#test-" + test; return; }
    if (LIB.some(g => g.id === d.guide.id)) d.guide.id += "-live";
    while (E.RESERVED.includes(d.guide.id)) d.guide.id += "-app";
    S.drafts[d.guide.id] = d; store.set("drafts", S.drafts);
    d.saved = await save(d); location.hash = "#" + d.guide.id;
  } catch (e) {
    clearInterval(tick); if (S.run !== r) return;
    if (e?.code === "cancelled" || e?.name === "AbortError") { S.run = null; route(); return; }
    r.err = WORDS[e?.code] || (["bad", "server"].includes(e?.code) || e instanceof Error ? e.message : "The research stopped part way. Try again."); draw();
  }
}
async function save(d) {
  if (!S.db) return false;
  try { const doc = S.db.doc("guides/" + d.guide.id); await doc.set(JSON.parse(JSON.stringify({ guide: d.guide, checks: d.checks, notes: d.notes, at: d.at, secs: d.secs }))); return true; } catch { return false; }
}
const VERD = { supported: "Confirmed", contradicted: "Disputed", unclear: "Not found" };
function draftTop(d) {
  const c = d.checks || [], n = v => c.filter(x => x.verdict === v).length, bad = c.filter(x => x.verdict === "contradicted");
  return `<div class="band" style="padding-bottom:0"><div class="in"><div class="flag"><p><b>Researched by an agent on ${h(nice(from(d.at) || today(), 1))}. No person has checked it.</b>${d.secs ? ` It took ${d.secs < 90 ? d.secs + " seconds" : Math.round(d.secs / 60) + " minutes"}.` : ""}</p>${(d.notes || []).map(x => `<p>${h(x)}</p>`).join("")}</div>
${c.length ? `<h2>The second check: ${n("supported")} of ${c.length} claims confirmed</h2><p>${bad.length ? `It disputes ${bad.length}. Settle ${bad.length === 1 ? "that one" : "those"} before you plan around this guide.` : "It found nothing that contradicts the guide."}</p><details${bad.length ? " open" : ""}><summary>See each claim</summary><ul class="chk">${[...c].sort((a, b) => (a.verdict === "contradicted" ? 0 : 1) - (b.verdict === "contradicted" ? 0 : 1)).map(x => `<li><b class="${x.verdict}">${VERD[x.verdict]}</b><div>${h(x.text)}${x.note ? `<br><span class="small">${h(x.note)}</span>` : ""}${x.at ? ` <a class="src" target="_blank" rel="noopener" href="${h(x.at)}">source</a>` : ""}</div></li>`).join("")}</ul></details>` : ""}</div></div>`;
}
function testView(id, job) {
  const g = LIB.find(x => x.id === id), d = S.test; if (!g || !d || d.of !== id) { location.hash = "#" + id; return; }
  const s = E.grade(d.guide, g.facts), n = s.filter(x => x.hit).length;
  guide(d.guide, job, { checks: d.checks, top: `<div class="band" style="padding-bottom:0"><div class="in"><h2>The agent found ${n} of our ${s.length} key facts</h2><p>It worked without seeing our guide. This is a word match, so read the draft below before you trust the score. <a href="#${h(id)}">Compare with our guide</a></p><ul class="chk">${s.map(x => `<li><b class="${x.hit ? "" : "no"}">${x.hit ? "Found" : "Missed"}</b><div>${h(x.label)}</div></li>`).join("")}</ul></div></div>` + draftTop(d) });
}

/* ---------- how ---------- */
function how() {
  main.innerHTML = `<div class="band sea"><div class="in"><h1 tabindex="-1">Composio already explains setup. The missing part is the wait.</h1><p class="lead">Composio's auth page lists 99 setup guides. The list doesn't show how long approval takes. Its Google guide explains verification well, but gives no review time. So I didn't write a hundredth setup guide. I built the part a developer needs to choose a launch date.</p></div></div>
<div class="band"><div class="in two"><div><h2>Three decisions I'd defend</h2><h3>The permission sets the wait, not the app</h3><p>"How long does Gmail take?" has no answer. Sending and reading are different approvals. So every guide starts with what the agent needs to do.</p><h3>Two dates, never one</h3><p>When the first outside user can connect, and when you're fully approved. HubSpot is same-day for 25 customers and weeks for the next one. One number would hide that.</p><h3>No published time means no number</h3><p>If a provider doesn't say how long it takes, the chart shows stripes and tells you to ask. A made-up number gets copied into someone's launch plan.</p></div>
<div><h2>How a new guide is made</h2><h3>1. Research</h3><p>An agent picks the provider's own pages and our code opens them. It then chooses more from the links on those pages and the provider's list of all its pages. You watch each page as it opens. The guide can only use what was opened.</p><h3>2. Rules, in code</h3><p>No source, no approver, or no blockers means no guide. If a waiting time isn't written on the page it cites, the code deletes it. That part isn't left to an AI.</p><h3>3. A second pass</h3><p>A fresh agent compares each claim with the page it cites. What fails goes back to be fixed or removed, then it's checked again. You see anything that still fails.</p><h3>4. A test anyone can run</h3><p>Open any of the eight guides and press "Run the test". The agent starts from nothing and we count the facts it finds.</p></div></div></div>
<div class="band" style="padding-top:0"><div class="in two"><div><h2>What this doesn't prove yet</h2><ul class="plain"><li>The eight guides come from documentation, plus setup attempts. Only GitHub got as far as a real app, and nobody has completed a user connection or submitted anything for review. <a href="#evidence">See what was checked</a></li><li>A few pages were read as saved copies. The date is next to each source.</li><li>The minutes of work are estimates.</li><li>The second pass is still an AI. It can miss mistakes, so a person still has to open the sources.</li><li>The published times are the providers' own. Real queues may be slower.</li></ul></div>
<div><h2>What I'd do next at Composio</h2><ul class="plain"><li><b>Start with apps that have no managed app.</b> There, every developer has to do this. X is one.</li><li><b>Replace published times with real ones.</b> Composio's customers go through these reviews. Asking for two dates, submitted and approved, would beat anything the providers publish.</li><li><b>Show the wait at the moment of choice.</b> When someone adds a permission in an auth config, say what it does to the launch date.</li><li><b>Measure one thing:</b> how many developers who start their own OAuth app get a first outside user connected, and how long it takes.</li></ul></div></div>
<div class="in" style="margin-top:36px"><h2>What opening one real form taught me</h2><p>GitHub looked like the easy one. Its live form now has a setting called "Expire user access tokens", ticked by default. <a target="_blank" rel="noopener" href="https://blog.github.com/changelog/2026-12-04-require-expiring-user-tokens-for-new-github-apps-and-oauth-apps-ga-ga/">From 5 January 2027</a>, new apps can't turn it off. Composio's GitHub guide doesn't mention it. Anyone following the guide in January gets eight-hour tokens and may not know why a connection stopped.</p><p>So a library of 100 guides needs a way to notice when a provider's form changes. I'd re-read each form and changelog on a schedule and flag guides that no longer match.</p><h2 style="margin-top:32px">One thing I noticed in the docs</h2><p>Composio's public pages show more than one redirect address, and mixing them fails: <code>/api/v1/auth-apps/add</code> in the <a target="_blank" rel="noopener" href="https://composio.dev/auth/gmail">Gmail guide</a> and <code>/api/v3/toolkits/auth/callback</code> in the <a target="_blank" rel="noopener" href="https://docs.composio.dev/docs/custom-auth-configs">custom auth docs</a>. The docs say the older one still works, but the two sides must match exactly. We registered a GitHub app with the newer one and tried the older one. GitHub refused it. So every guide here says to copy the address from your auth config.</p><p class="small">I used Claude to research the eight guides and to build this page. The live research runs on ${SAMPLE ? "your own Claude account, and it asks before it starts" : "my own server, with an AI model on a free plan, so it can run out for the day"}.</p></div></div>`;
}

/* ---------- routing ---------- */
async function route() {
  const hash = decodeURIComponent(location.hash.slice(1)); view = null;
  if (hash.startsWith("x.")) { try { const o = await E.unpack(hash.slice(2)), v = E.validate(o.guide); if (!v.guide) throw 0; const d = { guide: v.guide, checks: Array.isArray(o.checks) ? E.readChecks({ checks: o.checks }, E.claims(v.guide)) : null, notes: v.notes, at: o.at }; show(d); } catch { oops("This link is broken or incomplete. Ask for it again."); } return end(); }
  if (hash === "new") { if (S.run) { main.innerHTML = runHTML(); pagesOut(); } else main.innerHTML = `<div class="band sea" style="min-height:46vh"><div class="in"><h1 tabindex="-1">Research a new app</h1><p class="lead">Type a name or a website. You'll get the approvals, the waits, the steps and the blockers, with a link behind each one. It takes two to four minutes.</p>${askHTML(S.app)}<p>In a hurry? See two guides the agent already wrote: ${Object.entries(LIVE).map(([id, x]) => `<a href="#${id}">${h(x.guide.name)}</a>`).join(" and ")}.</p><p class="small">${SAMPLE ? "This uses Claude with web search on your own account. You'll be asked first." : ""}</p></div></div>`; S.app = ""; return end(); }
  if (hash === "evidence") { evidence(); return end(); }
  if (hash === "how") { how(); return end(); }
  if (hash.startsWith("test-")) { testView(hash.slice(5)); return end(); }
  if (!hash || hash === "home") { home(); return end(); }
  const [id, job] = hash.split("--"), g = LIB.find(x => x.id === id);
  if (g) { guide(g, job); return end(); }
  if (S.drafts[id]) { show(S.drafts[id], job); return end(); }
  if (globalThis.LIVE?.[id]) { const x = LIVE[id], v = E.validate(x.guide, x.guide.sources.map(s => s.u)); show({ ...x, guide: { ...v.guide, id }, checks: E.readChecks({ checks: x.checks }, E.claims(v.guide)) }, job); return end(); }
  main.innerHTML = `<div class="band"><div class="in"><p>Opening the guide.</p></div></div>`; await ready;
  try { const s = S.db && await S.db.doc("guides/" + id).get(); if (location.hash.slice(1).split("--")[0] !== id) return; if (s?.exists) { const x = s.data(), v = E.validate(x.guide); if (v.guide) { show({ ...x, guide: { ...v.guide, id }, checks: x.checks ? E.readChecks({ checks: x.checks }, E.claims(v.guide)) : null, saved: true }, job); return end(); } } } catch {}
  oops(`There's no guide called "${id}" here yet.`); end();
}
const show = (d, job) => { guide(d.guide, job, { checks: d.checks, top: draftTop(d) }); view.d = d; };
const oops = t => { main.innerHTML = `<div class="band"><div class="in"><h1 tabindex="-1">Guide not found</h1><p>${h(t)}</p>${askHTML()}</div></div>`; };
let first = true;
const lite = () => main.querySelectorAll(".band:not(.sea)").forEach(e => e.classList.add("lite"));
const end = () => { lite(); if (!first) { window.scrollTo(0, 0); main.querySelector("h1")?.focus({ preventScroll: true }); } first = false; };

/* ---------- events ---------- */
const say = t => { const e = document.getElementById("say"); if (e) e.textContent = t; };
async function copy(t, ok) { try { await navigator.clipboard.writeText(t); say(ok); return true; } catch { say("Your browser blocked copying. Select the text instead."); return false; } }
async function link() {
  const { g, j, d } = view, lib = LIB.includes(g), base = PAGE_URL || location.href.replace(/#.*$/, "");
  if (lib || (SAMPLE && d?.saved)) return copy(`${base}#${g.id}--${j.id}`, "Link copied.");
  if (!SAMPLE) return copy(`${base}#x.${await E.pack({ guide: g, checks: d?.checks, at: d?.at })}`, "Link copied. The whole guide travels inside the link, so anyone can open it.");
  return copy(E.markdown(g, view.checks), "This guide is saved in your browser only, so a link wouldn't open for others. The full text is copied instead.");
}
document.addEventListener("click", e => {
  const b = e.target.closest("button,a"); if (!b) return; const d = b.dataset;
  if (d.app !== undefined) { S.app = d.app; if (b.tagName === "BUTTON") { e.preventDefault(); start(d.app); } }
  else if (d.open) location.hash = "#" + d.open;
  else if (d.job) { const y = scrollY, g = view.g; if (S.test && location.hash.startsWith("#test-")) testView(S.test.of, d.job); else if (LIB.includes(g)) { history.replaceState(null, "", `#${g.id}--${d.job}`); guide(g, d.job); } else { const dd = view.d; dd ? show(dd, d.job) : guide(g, d.job, { checks: view.checks }); } scrollTo(0, y); main.querySelector(`[data-job="${d.job}"]`)?.focus({ preventScroll: true }); }
  else if (d.copy === "md") copy(E.markdown(view.g, view.checks), "Guide copied. Paste it into a doc or a ticket.");
  else if (d.copy === "link") link();
  else if (d.copy === "brief") copy(E.brief(view.g, view.j), "Brief copied. Paste it into Claude Code, Cursor or any agent.");
  else if (d.slack) {
    const n = document.getElementById("sname").value.trim(), u = E.https(document.getElementById("sredir").value.trim()), o = document.getElementById("slackout"); store.set("sname", n); store.set("sredir", u);
    if (!n || !u) { o.textContent = !n ? "Type your app's name first." : "Paste the full redirect address, starting with https://"; return; }
    o.innerHTML = `<a target="_blank" rel="noopener" href="${h(E.slackLink(n, u, SCOPES[d.slack]))}">Open Slack with the form filled in</a>`;
  }
  else if (d.copy === "msg") { copy(view.g.message.text, "Message copied.").then(ok => { if (ok) { b.textContent = "Copied"; setTimeout(() => { b.textContent = "Copy message"; }, 1800); } }); }
  else if (d.test) start(LIB.find(g => g.id === d.test).name, d.test);
  else if (d.stop !== undefined) { S.run?.ctl.abort(); }
});
document.addEventListener("submit", e => { if (e.target.matches("[data-ask]")) { e.preventDefault(); const v = e.target.app.value.trim(), s = E.slug(v), g = LIB.find(x => x.id === s || x.name.toLowerCase() === v.toLowerCase() || [x.site, ...x.also].some(y => E.slug(y) === s)); if (g) location.hash = "#" + g.id; else start(v); } });
document.addEventListener("input", e => { const t = e.target; if (t.id === "q") { S.q = t.value; chart(); } else if (t.id === "kind") { S.kind = t.value; chart(); } });
document.addEventListener("change", e => {
  const t = e.target;
  if (t.id === "launch") { if (!from(t.value) || from(t.value) < today()) { t.value = S.launch; return; } S.launch = t.value; store.set("launch", t.value); if (view) { const y = scrollY; if (view.d) show(view.d, view.j.id); else if (LIB.includes(view.g)) guide(view.g, view.j.id); else testView(S.test.of, view.j.id); scrollTo(0, y); document.getElementById("launch")?.focus({ preventScroll: true }); } else chart(); }
  else if (t.dataset.done) { const k = "done:" + view.g.id, o = store.get(k, {}); o[t.dataset.done] = t.checked; store.set(k, o); t.closest("li").classList.toggle("done", t.checked); }
});
addEventListener("hashchange", route);
/* Inside Claude, research runs on the viewer's account. Elsewhere it goes to our own server. */
const within = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms, null))]);
const ready = (async () => {
  if (!SAMPLE) { S.ai = null; return; }
  const [ai, db] = await Promise.all([within(claude.use("sample").catch(() => null), 12000), within(claude.use("db").catch(() => null), 12000)]);
  S.db = db; S.ai = ai || null;
})();
const boot = d => { if (d?.launch) S.launch = d.launch; if (d?.q) S.q = d.q; route(); };
window.claude?.hot?.snapshot?.(() => ({ launch: S.launch, q: S.q }));
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
