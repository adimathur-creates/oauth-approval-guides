# OAuth approval guides

A take-home for Composio's APM, integrations role. Pick an app and a launch date. You see how hard approval is, when to submit, who has to say yes, what an agent can do for you, and what to do when you get stuck. Name an app that isn't here and an agent researches it live.

## Run it
The page is static, and research needs one server function (`api/research.js`).

1. Get a free Gemini API key at https://aistudio.google.com/apikey. No card is needed.
2. Import this repository on Vercel, add the key as `GEMINI_API_KEY`, and deploy.

`ANTHROPIC_API_KEY` or `AI_GATEWAY_API_KEY` work too. `RESEARCH_MODEL` picks a different model. Research can take a few minutes, so the function may run for 300 seconds. On the free plan it can run out for the day, and the page says so.

No secret belongs in this repository.

## Key decisions
1. **Approval, not setup.** Composio's auth page already lists 99 setup guides. They don't show how long approval takes, so this links to them for the clicks and covers the wait.
2. **Start from the permission, not the app.** Sending from Gmail and reading Gmail are different approvals with different waits.
3. **Two dates.** When the first outside user can connect, and when you're fully approved. HubSpot is same-day until 25 installs.
4. **No published time means no number.** The chart shows stripes and tells you to ask.
5. **Code checks what code can check.** The agent picks pages, but our code opens them. If a waiting time isn't written on the page it cites, code deletes it. Then a second pass tries to prove the guide wrong.
6. **The generator can be tested.** It researches our eight apps blind and is scored on key facts. The scoring is built so that one app's guide can't pass another app's test.
7. **One difficulty rule.** Easy: nobody approves. Medium: someone does. Hard: over six weeks, an audit, or a partnership.

## What was tested
- Guidance against sources: 5 claims corrected, 4 blockers added, 3 questions still open. See "What was checked" in the app.
- Setup: each provider's app page was opened with nobody signed in. Seven of eight stopped at sign-in. HubSpot gave no clear result.
- GitHub, for real: a test app was registered. That showed an expiring-token setting that Composio's guide doesn't mention (compulsory from 5 January 2027), that users see `backend.composio.dev` on the consent screen, and that Composio's older redirect address is refused.
- Code: `npm test`, and `python3 test/page.py` (needs Playwright and Chrome). The page tests use a stand-in for the AI.

## Limitations
- Only GitHub has been tried with a real app. No user connection was completed, and nothing was submitted for review.
- Pages that need scripts to show their text are read through r.jina.ai, a public reader.
- The Slack link follows Slack's documented format but hasn't been tried past the sign-in.
- Waits are the providers' published times. Minutes of work are estimates.
- The second agent can miss mistakes. A person should open the sources.
- The generator's score is a word match. `npm run eval` runs it on all eight apps and costs API credit.
- 92 apps are names only.

## How AI was used
Claude researched the eight guides and wrote most of the code. The public site's live research runs on Gemini's free plan.

## Files
- `public/data.js`: guides, checks, attempts, the 92 names
- `public/engine.js`: dates, rules, prompts, agent brief
- `public/app.js`, `public/index.html`: the page
- `api/research.js`: the research server
- `eval/run.mjs`, `test/`: the blind test and the code tests
