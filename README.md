# OAuth approval guides

A take-home for Composio's APM, integrations role. Pick an app and a launch date. You see how hard approval is, when to submit, who has to say yes, what an agent can do for you, and what to do when you get stuck. Name an app that isn't here and an agent researches it live.

## Run it
The page is static, and research needs one server function (`api/research.js`).

**On Vercel:** import this repository and deploy. There is no API key to add. The function signs in to Vercel AI Gateway with the short-lived token that Vercel attaches to each request. Set a spending budget for the project under AI Gateway.

**Anywhere else:** set `AI_GATEWAY_API_KEY` or `ANTHROPIC_API_KEY`. `RESEARCH_MODEL` picks a different model.

Research can take a few minutes, so the function is allowed to run for 300 seconds. No secret belongs in this repository.

## Key decisions
1. **Approval, not setup.** Composio's auth page already lists 99 setup guides. They don't show how long approval takes, so this links to them for the clicks and covers the wait.
2. **Start from the permission, not the app.** Sending from Gmail and reading Gmail are different approvals with different waits.
3. **Two dates.** When the first outside user can connect, and when you're fully approved. HubSpot is same-day until 25 installs.
4. **No published time means no number.** The chart shows stripes and tells you to ask.
5. **The writer doesn't check its own work.** One agent writes the guide, code refuses it if sources are missing, and a second agent tries to prove it wrong.
6. **The generator can be tested.** It researches our eight apps blind and is scored on key facts. The scoring is built so that one app's guide can't pass another app's test.
7. **One difficulty rule.** Easy: nobody approves. Medium: someone does. Hard: over six weeks, an audit, or a partnership.

## What was tested
- Guidance against sources: 5 claims corrected, 4 blockers added, 3 questions still open. See "What was checked" in the app.
- Setup: each provider's app page was opened with nobody signed in. Seven of eight stopped at sign-in. HubSpot gave no clear result. GitHub's form was then read while signed in, without submitting. It showed an expiring-token setting that Composio's guide doesn't mention and that becomes compulsory on 5 January 2027.
- Code: `npm test`, and `python3 test/page.py` (needs Playwright and Chrome). The page tests use a stand-in for the AI.

## Limitations
- No app has been created, submitted or approved with these steps.
- The Slack link follows Slack's documented format but hasn't been tried past the sign-in.
- Waits are the providers' published times. Minutes of work are estimates.
- The second agent can miss mistakes. A person should open the sources.
- The generator's score is a word match. `npm run eval` runs it on all eight apps and costs API credit.
- 92 apps are names only.

## How AI was used
Claude researched the eight guides and wrote most of the code. The live research runs on Claude with web search.

## Files
- `public/data.js`: guides, checks, attempts, the 92 names
- `public/engine.js`: dates, rules, prompts, agent brief
- `public/app.js`, `public/index.html`: the page
- `api/research.js`: the research server
- `eval/run.mjs`, `test/`: the blind test and the code tests
