/* The library, read from the providers' own pages. Every stage, limit and blocker points at a source (s).
   Units: bd = business days, wk = weeks, d = calendar days, mn = minutes.
   A stage with no lo/hi means the provider publishes no time for it.
   "seen" is the date of the copy that was read. min = my estimate of your own work, in minutes. */
globalThis.LIBRARY = [
{
  id: "gmail", also: ["gmail.com", "mail.google.com", "google mail"], name: "Gmail", site: "google.com", setup: "https://composio.dev/auth/googleapps",
  summary: "Sending mail and reading mail are different approvals. Reading adds a six-week review and a security audit.",
  jobs: [
    { id: "send", label: "Send email", asks: "gmail.send", kind: "review",
      first: { when: "Same day", limit: "You can start before approval, but users see a warning screen and you stop at 100 new users for the life of the project.", s: "g-aud" },
      stages: [ { t: "Brand check", lo: 2, hi: 3, u: "bd", s: "g-faq" }, { t: "Sensitive scope review", lo: 10, hi: 10, u: "bd", s: "g-faq" } ],
      note: "Google classes this permission as sensitive, one level below restricted. There is no security audit.", s: "g-scopes" },
    { id: "read", label: "Read and search email", asks: "gmail.readonly", kind: "audit",
      first: { when: "Same day", limit: "You can start before approval, but users see a warning screen and you stop at 100 new users for the life of the project.", s: "g-aud" },
      stages: [ { t: "Brand check", lo: 2, hi: 3, u: "bd", s: "g-faq" }, { t: "Restricted scope review", lo: 6, hi: 6, u: "wk", s: "g-faq" }, { t: "Security audit", s: "g-res" } ],
      note: "The audit applies when mail passes through or is stored on a server, which is how most agents work. It has to be renewed every 12 months.", s: "g-res" },
    { id: "own", label: "Read email inside your own company only", asks: "gmail.readonly, Internal app", kind: "none",
      first: { when: "Same day", limit: "Only people in your own Google Workspace can connect. Your admin may still have to allow it.", s: "g-res" },
      stages: [], note: "Good for a pilot with your own team while the public review runs.", s: "g-res" }
  ],
  split: {"agent": ["Draft the home page, privacy policy and permission reasons", "Write the small redirect page for your domain", "Check that your privacy policy covers what Google asks for"], "you": ["Sign in to Google Cloud and accept its terms", "Prove you own the domain", "Record the video and press submit", "Choose and pay a security assessor"]},
  tried: [{"t": "Opened Google's app setup page without signing in", "r": "Stopped at Google's sign-in. An agent can't start this without you."}, {"t": "Read Google's public OAuth settings file", "r": "It lists no way to register an app automatically, so plan for a person to create it."}],
  steps: [
    { t: "Pick the narrowest permission that does the job", d: "If the agent only sends, ask for gmail.send and stop there. Asking for read access as well moves you from about three weeks to more than six, plus an audit.", who: "You", min: [10, 20], s: "g-scopes" },
    { t: "Set up a Google Cloud project just for production", d: "The 100-user allowance belongs to the project and never resets, so don't use it up on testing. Turn on the Gmail API.", who: "You", min: [10, 15], s: "g-aud" },
    { t: "Publish a home page and a privacy policy on your own domain", d: "Both must be public. The policy must sit on the same domain as the home page and say how you use, store and share Google data.", who: "An AI agent can draft it", min: [45, 90], s: "g-res", jobs: ["send", "read"] },
    { t: "Prove you own the domain", d: "Verify it in Google Search Console with an account that is an owner or editor of the project.", who: "You", min: [10, 20], s: "g-res", jobs: ["send", "read"] },
    { t: "Send Google back to your own domain, not Composio's", d: "Google asks you to prove you own every domain on the app, and you can't prove you own composio.dev. Make a page such as auth.yourapp.com/oauth/callback that forwards to Composio, and register that address with both Google and Composio.", who: "An AI agent can draft it", min: [30, 60], s: "c-goo", jobs: ["send", "read"] },
    { t: "Create a web client and add Composio's redirect address", d: "An internal app skips Google's review, so the address from your Composio auth config works as it is.", who: "You", min: [10, 15], s: "c-cfg", jobs: ["own"] },
    { t: "Get the brand check done and publish it", d: "Your scope review can't start until the branding is published. A pass expires if you don't publish within 7 days.", who: "Provider", min: [5, 10], s: "g-res", jobs: ["send", "read"] },
    { t: "Record the demo video", d: "Upload it to YouTube as unlisted. Show the consent screen in English, your app name, the client ID in the address bar, and what each permission is used for.", who: "You", min: [45, 90], s: "g-res", jobs: ["send", "read"] },
    { t: "Explain why a narrower permission won't work, then submit", d: "Use the text below as a start. Submit from the Verification Center.", who: "An AI agent can draft it", min: [20, 40], s: "g-res", jobs: ["send", "read"] },
    { t: "Contact a security assessor early", d: "You agree the price with the assessor, not with Google. Ask about their waiting list before you set a launch date.", who: "You", min: [30, 60], s: "g-faq", jobs: ["read"] },
    { t: "Put the yearly renewal in your calendar", d: "The audit has to be repeated at least every 12 months. Google's reminder goes to the project contacts, so keep them current.", who: "You", min: [5, 5], s: "g-res", jobs: ["read"] }
  ],
  blockers: [
    { q: "Every connection stops working after seven days", why: "The app is still in Testing. Google expires those sign-ins a week after consent.", do: "Move the publishing status to In production, then ask people to connect again.", s: "g-aud" },
    { q: "New users can't connect, but old ones can", why: "You have probably reached the 100-user limit for unverified apps. It can't be reset.", do: "Finish verification. Until then, use Composio's managed app for new users if its permissions are enough.", s: "g-aud" },
    { q: "Google won't verify your domain", why: "Composio's redirect address is on your app, and you don't own composio.dev. Listing it as an authorised origin blocks you too.", do: "Swap it for an address on your own domain that forwards to Composio. Test one connection, then remove Composio's address from the Google app.", s: "c-goo" },
    { q: "Google sends the review back", why: "Check these first: the video doesn't show the client ID, the privacy policy is on another domain, or you asked for more than you showed.", do: "Fix what applies, then reply to the reviewer. Remove any permission the video doesn't show in use.", s: "g-res" }
  ],
  message: { to: "Google's reviewer: why you need this permission", text: "[App name] is an assistant that works inside a user's own mailbox when they ask it to.\n\nPermission: [scope]\nWhat the user sees: [the feature, in one sentence]\nWhat we do with the data: [read / send] only the messages needed for that request. We [do / do not] store message content. Stored data is deleted after [number] days.\nWhy a narrower permission won't work: [name the next narrower scope] can't [the thing it can't do], which this feature needs.\nWhere to see it in the video: [minute:second]" },
  unknown: ["How long the security audit takes, or what it costs. Google publishes neither."],
  sources: [
    { id: "g-scopes", t: "Google: choose Gmail API scopes", u: "https://developers.google.com/workspace/gmail/api/auth/scopes", seen: "23 Dec 2026" },
    { id: "g-faq", t: "Google: OAuth verification FAQ", u: "https://support.google.com/cloud/answer/13463817?hl=en", seen: "20 Dec 2026" },
    { id: "g-res", t: "Google: restricted scope verification", u: "https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification", seen: "22 Dec 2026" },
    { id: "g-aud", t: "Google: manage app audience", u: "https://support.google.com/cloud/answer/15549945", seen: "21 Dec 2026" },
    { id: "c-goo", t: "Composio: Google OAuth guide", u: "https://composio.dev/auth/googleapps", seen: "23 Dec 2026" },
    { id: "c-cfg", t: "Composio: custom auth configs", u: "https://docs.composio.dev/docs/custom-auth-configs", seen: "23 Dec 2026" }
  ],
  facts: [ ["Send-only is a sensitive scope", "sensitive"], ["Reading mail is a restricted scope", "restricted"], ["Restricted review takes about 6 weeks", "6 weeks|six weeks|\"hi\":6,\"u\":\"wk\"|\"hi\":42"], ["Unverified apps stop at 100 users", "100[ -]?(new[ -])?user|100 new|100-user"], ["Audit repeats every 12 months", "12 months|annual|every year|yearly"], ["Testing sign-ins expire in 7 days", "7 days|seven days|7-day"], ["Google can't verify composio.dev, so use your own domain", "own domain[^.]{0,80}(forward|redirect|callback)|composio\\.dev"] ]
},
{
  id: "outlook", also: ["outlook.com", "outlook", "microsoft 365", "office 365", "microsoft365.com"], name: "Outlook and Microsoft 365", site: "microsoft.com", setup: "https://composio.dev/auth",
  summary: "Microsoft isn't usually the wait. Each customer's own IT admin is, and reading mail or calendars is what brings them in.",
  jobs: [
    { id: "send", label: "Send email", asks: "Mail.Send", kind: "review",
      first: { when: "Once your publisher badge is in place", limit: "Under Microsoft's managed setting, users can approve this themselves. A stricter company can still block it.", s: "m-pol" },
      stages: [ { t: "Microsoft partner account check", s: "m-pub" } ],
      note: "The badge itself takes minutes once you have a verified partner account. Microsoft gives no time for the partner check on that page.", s: "m-pub" },
    { id: "read", label: "Read mail and calendars", asks: "Mail.Read, Calendars.Read", kind: "admin",
      first: { when: "When that customer's admin says yes", limit: "Under Microsoft's managed setting, ordinary users can't approve these permissions. You go through this once per customer.", s: "m-pol" },
      stages: [ { t: "Microsoft partner account check", s: "m-pub" }, { t: "Customer's admin approves", s: "m-adm" } ],
      note: "Teams chat and most calendar permissions are on the same blocked list.", s: "m-pol" }
  ],
  split: {"agent": ["Compare your permissions with Microsoft's blocked list", "Write the email and approval link for each customer's admin", "Draft the security answers their IT team will ask for"], "you": ["Sign in with a work account and register the app", "Set up the partner account", "Get each customer's admin to say yes"]},
  tried: [{"t": "Opened Microsoft's admin centre without signing in", "r": "Stopped at Microsoft's sign-in."}, {"t": "Read Microsoft's public OAuth settings file", "r": "It lists no way to register an app automatically."}],
  steps: [
    { t: "Check whether your permission is on Microsoft's blocked list", d: "Mail.Send isn't on it. Mail.Read, Calendars.Read and Chat.Read are. That tells you if you're selling to a user or to an IT team.", who: "You", min: [10, 15], s: "m-pol" },
    { t: "Register the app from a work account", d: "Use a Microsoft Entra work account, not a personal one, and allow accounts from any organisation. A personal account can't get the publisher badge.", who: "You", min: [15, 25], s: "m-pub" },
    { t: "Set your own domain as the publisher domain", d: "An onmicrosoft.com address isn't accepted.", who: "You", min: [10, 20], s: "m-pub" },
    { t: "Add Composio's redirect address and only the permissions you need", d: "Copy the address from your Composio auth config so the two match exactly.", who: "You", min: [10, 15], s: "c-cfg" },
    { t: "Get the publisher badge", d: "It's free. You need a verified Microsoft partner account, matching domains, and admin roles in both Entra and Partner Center. Start the partner account first.", who: "You", min: [20, 60], s: "m-pub" },
    { t: "Send the approval link to each customer's admin", d: "Send it before the kickoff call, not during it. The message below includes the link format.", who: "Customer's admin", min: [5, 10], s: "m-adm", jobs: ["read"] },
    { t: "Then have users connect their own accounts", d: "The admin approves once for the company. Each user still connects their own mailbox afterwards.", who: "You", min: [5, 10], s: "c-out", jobs: ["read"] }
  ],
  blockers: [
    { q: "Users see \"Need admin approval\"", why: "Their company doesn't let staff approve this permission. Changing your Composio setup won't fix it.", do: "Send the admin link below. Once it's approved, the user starts a fresh connection.", s: "c-out" },
    { q: "Users see an \"unverified\" warning", why: "Your app is used outside your own company and has no publisher badge. Many companies block these apps outright.", do: "Finish publisher verification. It lowers the friction, but some companies will still need their admin.", s: "m-pub" },
    { q: "The agent is reading the admin's mailbox", why: "The admin signed in during the user's connection attempt, so their mailbox was connected instead.", do: "Remove that connection. Have the admin use the approval link only, then let the user connect.", s: "c-out" }
  ],
  message: { to: "Your customer's IT admin", text: "Hi [name],\n\n[Colleague] would like to use [app] with their Outlook account. Your Microsoft 365 settings need an admin to approve it first, so I'm writing to ask for that.\n\nIt asks for: [Mail.Read, Calendars.Read]\nWhat for: [one sentence]\nWhat it can't do: [send mail / delete mail / see other people's mailboxes]\n\nTo approve it for your company, open:\nhttps://login.microsoftonline.com/[your-domain]/adminconsent?client_id=[our client ID]\n\nThis approves the app only. Please don't connect your own mailbox. [Colleague] will connect theirs afterwards.\n\nOur security page is at [link], and I'm happy to answer questions." },
  unknown: ["How long Microsoft takes to verify a new partner account.", "How long a given customer's admin will take. Ask in the first sales call."],
  sources: [
    { id: "m-pol", t: "Microsoft: manage app consent policies", u: "https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/manage-app-consent-policies", seen: "19 Dec 2026" },
    { id: "m-pub", t: "Microsoft: publisher verification", u: "https://learn.microsoft.com/en-us/entra/identity-platform/publisher-verification-overview", seen: "19 Dec 2026" },
    { id: "m-adm", t: "Microsoft: grant tenant-wide admin consent", u: "https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/grant-admin-consent", seen: "19 Dec 2026" },
    { id: "c-out", t: "Composio: Outlook toolkit", u: "https://docs.composio.dev/toolkits/outlook", seen: "23 Dec 2026" },
    { id: "c-cfg", t: "Composio: custom auth configs", u: "https://docs.composio.dev/docs/custom-auth-configs", seen: "23 Dec 2026" }
  ],
  facts: [ ["Reading mail needs the customer's admin", "\"kind\":\"admin\""], ["Publisher verification is needed", "publisher verif|verified publisher"], ["It needs a Microsoft partner account", "partner"], ["The admin approval link", "adminconsent"] ]
},
{
  id: "slack", also: ["slack.com"], name: "Slack", site: "slack.dev", setup: "https://composio.dev/auth/slack_custom",
  summary: "You can install the same day. Reading message history at a useful speed takes a Marketplace listing, and you need ten active customers before you can apply.",
  jobs: [
    { id: "post", label: "Post messages", asks: "chat:write", kind: "review",
      first: { when: "Same day", limit: "Works without a listing. Slack's 2025 terms update points commercial apps to the Marketplace, so plan to list.", s: "s-rate" },
      stages: [ { t: "First check", lo: 0, hi: 10, u: "bd", s: "s-rev" }, { t: "Full review", lo: 0, hi: 10, u: "wk", s: "s-rev" } ],
      note: "You can only submit once the app is installed on at least 10 workspaces that were active in the last 28 days.", s: "s-rev" },
    { id: "history", label: "Read channel history", asks: "channels:history", kind: "review",
      first: { when: "Same day, but very slow", limit: "An unlisted commercial app gets one history request a minute and 15 messages each time.", s: "s-rate" },
      stages: [ { t: "First check", lo: 0, hi: 10, u: "bd", s: "s-rev" }, { t: "Full review", lo: 0, hi: 10, u: "wk", s: "s-rev" } ],
      note: "Slack looks harder at apps that ask for history and says broad access is unlikely to pass without a clear use. You need 10 active workspaces to submit.", s: "s-req" },
    { id: "custom", label: "Read history for one customer", asks: "channels:history, app built in their workspace", kind: "none",
      first: { when: "Same day", limit: "An app the customer creates for its own workspace keeps the higher limit: 50 or more requests a minute.", s: "s-old" },
      stages: [], note: "The way through for a first big customer. They create the app and you use their client ID in a separate auth config.", s: "s-old" }
  ],
  split: {"agent": ["Fill in the whole app form for you, with the button on this page", "Write the reason for each permission", "Draft the landing, support and privacy pages"], "you": ["Sign in, choose a workspace and press Create", "Find ten active workspaces", "Record the demo, submit and answer the reviewer"]},
  tried: [{"t": "Opened Slack's create-app page without signing in", "r": "Stopped at sign-in. Slack does accept a link that fills in the form, so the agent can do the typing."}, {"t": "Built that link from the choices on this page", "r": "It follows Slack's documented format. It hasn't been tried past the sign-in."}],
  steps: [
    { t: "Decide whether you really need history", d: "If the agent only has to reply when mentioned or post updates, skip history. It triggers the tougher review and the speed limit.", who: "You", min: [10, 20], s: "s-req" },
    { t: "Create the Slack app and add Composio's redirect address", d: "Composio's Slack guide shows each click. Copy the address from your auth config so the two match exactly.", who: "You", min: [15, 25], s: "c-cfg" },
    { t: "Write one reason for each permission", d: "Slack wants the smallest set, a specific reason for each, and nothing for features you haven't built.", who: "An AI agent can draft it", min: [15, 30], s: "s-req" },
    { t: "Get to 10 active workspaces and 20 monthly users", d: "Start on this today, even though it comes fourth. Line up ten customers or design partners now, because the review can't start without them.", who: "You", min: [30, 60], s: "s-rev", jobs: ["post", "history"] },
    { t: "Publish a landing page, a support page and a privacy policy", d: "All public, no login. Say which AI model you use, how long data is kept, and that answers can be wrong.", who: "An AI agent can draft it", min: [60, 120], s: "s-req", jobs: ["post", "history"] },
    { t: "Stop storing Slack messages", d: "Slack expects agents to fetch data when it's needed and keep only metadata. Training a model on Slack data is not allowed.", who: "You", min: [30, 120], s: "s-req", jobs: ["post", "history"] },
    { t: "Test everything, then submit once", d: "During the first check, every resubmission sends you to the back of the queue. After a full reviewer is assigned, it doesn't.", who: "You", min: [45, 90], s: "s-rev", jobs: ["post", "history"] },
    { t: "Ask the customer to create the app in their own workspace", d: "Send them the permission list and the redirect address. Keep their client ID and secret in their own auth config.", who: "Customer's admin", min: [20, 40], s: "s-old", jobs: ["custom"] }
  ],
  blockers: [
    { q: "The agent takes hours to read a channel", why: "Unlisted commercial apps are held to one history request a minute, 15 messages at a time.", do: "For one customer, use an app built in their workspace. For everyone, get listed.", s: "s-rate" },
    { q: "Slack won't review the app yet", why: "It has too little use. Slack's November 2026 rule sets the bar at 10 active workspaces and 20 monthly active users. If you submit too early, you can't try again for 30 days.", do: "Offer early customers an unlisted install now, count only workspaces used in the last 28 days, and don't submit until you're past both numbers.", s: "s-use" },
    { q: "You're listed, but now you need one more permission", why: "Changes to a published app are reviewed again, which can take up to 6 weeks.", do: "Group permission changes into one release, and keep the current version working while you wait.", s: "s-rev" }
  ],
  message: { to: "Slack's reviewer: why you need message history", text: "Permission: channels:history\nFeature that uses it: [for example, \"Summarise this channel\", started by a user]\nWhen we call it: only when a user asks, and only for the channel they name.\nWhat we keep: message IDs and timestamps. We don't store message text, and we don't train models on it.\nWho can see the result: only people who can already see that channel.\nWhy a smaller permission won't work: app_mentions:read only shows messages that mention us, so it can't cover [feature].\nHow to test it: [steps, plus a test login]" },
  unknown: ["How much longer the tougher review takes. Slack says it happens but gives no separate time.", "Which of Composio's two managed Slack apps suits you. Its Standard app is approved by Slack but doesn't receive some message triggers, so check before you build on them."],
  sources: [
    { id: "s-rev", t: "Slack: Marketplace review process", u: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide", seen: "22 Dec 2026" },
    { id: "s-use", t: "Slack: submission criteria change, 2 November 2026", u: "https://docs.slack.dev/changelog/2026/11/02/slack-marketplace-submission-criteria", seen: "23 Dec 2026" },
    { id: "s-req", t: "Slack: Marketplace guidelines", u: "https://docs.slack.dev/slack-marketplace/slack-marketplace-app-guidelines-and-requirements", seen: "23 Dec 2026" },
    { id: "s-rate", t: "Slack: rate limits for apps outside the Marketplace", u: "https://docs.slack.dev/changelog/2025/05/29/rate-limit-changes-for-non-marketplace-apps", seen: "23 Dec 2026" },
    { id: "s-old", t: "Slack: terms and rate limit FAQ", u: "https://api.slack.com/changelog/2025-05-terms-rate-limit-update-and-faq", seen: "23 Dec 2026" },
    { id: "c-man", t: "Composio: managed OAuth apps", u: "https://docs.composio.dev/toolkits/managed-auth", seen: "23 Dec 2026" },
    { id: "c-cfg", t: "Composio: custom auth configs", u: "https://docs.composio.dev/docs/custom-auth-configs", seen: "23 Dec 2026" }
  ],
  facts: [ ["Full review takes up to 10 weeks", "10 weeks|ten weeks|\"hi\":10,\"u\":\"wk\"|\"hi\":70"], ["First check takes up to 10 business days", "10 business days|\"hi\":10,\"u\":\"bd\""], ["10 active workspaces before you can submit", "10 (or more )?(active )?workspaces|ten active|10\\+ (active )?workspaces"], ["Unlisted history is 1 request a minute", "(1|one) (history )?(request|call)s?( per| a|/) ?min|1 rpm"], ["Unlisted history returns 15 messages", "15 (messages|objects)"] ]
},
{
  id: "hubspot", also: ["app.hubspot.com"], name: "HubSpot", site: "hubspot.com", setup: "https://composio.dev/auth/hubspot",
  summary: "Here the number of customers sets the wait, not the permission. You can start today and stop at 25 installs until you're listed.",
  jobs: [
    { id: "few", label: "Connect up to 25 customers", asks: "The CRM permissions you use", kind: "none",
      first: { when: "Same day", limit: "New Marketplace-type apps stop at 25 installs until the listing is approved. Users see a warning that HubSpot hasn't reviewed the app.", s: "h-cap" },
      stages: [], note: "Enough for a pilot. Start the listing before you need customer 26.", s: "h-cap" },
    { id: "many", label: "Connect any number of customers", asks: "The CRM permissions you use, plus a listing", kind: "review",
      first: { when: "Same day, up to 25", limit: "The 25-install limit goes away when the listing is approved.", s: "h-cap" },
      stages: [ { t: "First review", lo: 0, hi: 10, u: "bd", s: "h-req" }, { t: "Fixes and feedback", lo: 0, hi: 60, u: "d", s: "h-req" } ],
      note: "You need three active installs at companies you have no tie to, each used in the last 30 days.", s: "h-req" }
  ],
  split: {"agent": ["Draft the listing, setup guide and privacy policy", "Find permissions you ask for but never use", "Write the note that warns customers about the message"], "you": ["Sign in and create the app", "Get three unrelated companies using it", "Agree to the partner terms and submit"]},
  tried: [{"t": "Tried to open HubSpot's developer page without signing in", "r": "No clear result, so this step is untested."}],
  steps: [
    { t: "Check whether HubSpot will call you an AI connector", d: "If your app mainly links HubSpot to an outside AI tool, it must use user-level permissions or HubSpot's own MCP server. Decide this before you build.", who: "You", min: [15, 30], s: "h-req" },
    { t: "Create the app with OAuth as its only sign-in", d: "A listing needs OAuth as the sole method. Add Composio's redirect address from your auth config.", who: "You", min: [20, 30], s: "h-req" },
    { t: "Ask only for permissions you use on day one", d: "Unused ones have to be removed before you're listed.", who: "You", min: [10, 20], s: "h-req" },
    { t: "Warn your first customers about the message they'll see", d: "HubSpot asks people to confirm before they connect an app it hasn't reviewed. Tell them first so it doesn't look like a mistake.", who: "An AI agent can draft it", min: [5, 10], s: "h-warn" },
    { t: "Get three unrelated companies using it", d: "Your own test accounts don't count.", who: "You", min: [30, 60], s: "h-req", jobs: ["many"] },
    { t: "Prepare the listing", d: "Working links, a setup guide, a support contact, and pricing that matches your site. A mismatch puts the listing back to draft.", who: "An AI agent can draft it", min: [60, 120], s: "h-req", jobs: ["many"] },
    { t: "Submit one app only", d: "A second app sent in while the first is being reviewed is rejected automatically.", who: "You", min: [15, 30], s: "h-req", jobs: ["many"] }
  ],
  blockers: [
    { q: "Customer 26 can't install", why: "You've reached the limit for apps without an approved listing.", do: "Submit the listing. For one urgent customer, check whether Composio's managed app has the permissions you need.", s: "h-cap" },
    { q: "Customers are scared off by the warning", why: "It shows for any app outside the Marketplace that HubSpot hasn't reviewed.", do: "Send the note below first. Only a listing removes the warning.", s: "h-warn" },
    { q: "The listing went back to draft", why: "HubSpot does this for dead links, missing setup steps, or prices that don't match your site.", do: "Fix every item in the feedback, then resubmit. HubSpot says the whole process should take no more than 60 days from the first feedback.", s: "h-req" }
  ],
  message: { to: "Your first HubSpot customers", text: "Hi [name],\n\nWhen you connect HubSpot to [app], you'll see a message saying HubSpot hasn't reviewed the app yet. That's expected. We're new, and our listing is still in progress.\n\nWe ask for: [permissions]\nWe use them to: [one sentence]\nWe never: [for example, delete records]\n\nYou can disconnect at any time from Connected Apps in your HubSpot settings. If you'd rather wait for the listing, tell me and I'll write to you the day it's approved." },
  unknown: ["Whether HubSpot would class an app that connects through Composio as an AI connector. Ask its Ecosystem Quality team before you build."],
  sources: [
    { id: "h-req", t: "HubSpot: Marketplace listing requirements", u: "https://developers.hubspot.com/docs/apps/developer-platform/list-apps/listing-your-app/app-marketplace-listing-requirements", seen: "27 Oct 2026" },
    { id: "h-cap", t: "HubSpot community: new install limits", u: "https://community.hubspot.com/t/new-marketplace-distribution-app-install-limits/139886", seen: "23 Dec 2026" },
    { id: "h-warn", t: "HubSpot: confirmation step for unverified apps", u: "https://developers.hubspot.com/changelog/new-confirmation-step-for-unverified-third-party-app-installs", seen: "23 Dec 2026" }
  ],
  facts: [ ["Unlisted apps stop at 25 installs", "25[ -]?install|25 (customers|accounts|portals)"], ["Three active installs before listing", "(three|3) (active|unique|unaffiliated|production)"], ["First review within 10 business days", "10 business days|\"hi\":10,\"u\":\"bd\""], ["Unreviewed apps show a warning", "warning|unverified"] ]
},
{
  id: "salesforce", also: ["developer.salesforce.com"], name: "Salesforce", site: "salesforce.com", setup: "https://composio.dev/auth",
  summary: "Since September 2025 most users can't connect an app their admin hasn't installed. Plan around that person, not around Salesforce.",
  jobs: [
    { id: "org", label: "Connect a customer's Salesforce", asks: "API access for the signed-in user", kind: "admin",
      first: { when: "When that customer's admin installs the app", limit: "Most users are blocked from an app their company hasn't installed. You go through this once per customer.", s: "f-use" },
      stages: [ { t: "Customer's admin installs the app", s: "f-use" } ],
      note: "No Salesforce review is needed for this route.", s: "f-use" },
    { id: "list", label: "List on Salesforce's marketplace", asks: "API access, plus a security review", kind: "review",
      first: { when: "When that customer's admin installs the app", limit: "You can sell directly while the review runs.", s: "f-use" },
      stages: [ { t: "Submission check", lo: 1, hi: 2, u: "wk", s: "f-rev" }, { t: "Security test", lo: 3, hi: 4, u: "wk", s: "f-rev" }, { t: "Second test, if the first fails", lo: 0, hi: 3, u: "wk", s: "f-rev" } ],
      note: "Salesforce says people who skip their own testing rarely pass first time, so the second test is counted here.", s: "f-rev" }
  ],
  split: {"agent": ["Write the admin's install note", "Explain each scan finding and draft fixes", "Prepare the documents for the security review"], "you": ["Sign in to a Salesforce org and create the app", "Reach the customer's admin", "Join the partner programme and submit"]},
  tried: [{"t": "Opened Salesforce without signing in", "r": "Stopped at sign-in."}, {"t": "Read Salesforce's public OAuth settings file", "r": "It does list an automatic registration address. We didn't call it, so don't count on it."}],
  steps: [
    { t: "Create an External Client App, not a connected app", d: "New connected apps are switched off by default in every org. Older tutorials still show the old screen.", who: "You", min: [25, 40], s: "f-new" },
    { t: "Add Composio's redirect address", d: "Copy it from your auth config so the two match exactly. A customer with its own Salesforce address may need its own auth config.", who: "You", min: [10, 20], s: "c-own" },
    { t: "Try it from a second Salesforce org", d: "It will work in the org where you made it. The problems show up in someone else's.", who: "You", min: [30, 60], s: "f-use" },
    { t: "Find the Salesforce admin before the kickoff call", d: "The person buying your product is rarely the person who can install it.", who: "You", min: [5, 10], s: "f-use" },
    { t: "Send the admin the install note", d: "They approve it in Setup, under Connected Apps OAuth Usage, then choose which profiles can use it.", who: "Customer's admin", min: [10, 20], s: "f-use" },
    { t: "Join the partner programme and run the scans", d: "Fix every issue the scanners find, or write down why it's a false alarm, before you submit.", who: "You", min: [240, 960], s: "f-rev", jobs: ["list"] },
    { t: "Submit with a working test org and documents", d: "A missing item means the review doesn't start.", who: "You", min: [120, 240], s: "f-rev", jobs: ["list"] }
  ],
  blockers: [
    { q: "The user is told the app is blocked", why: "Their company hasn't installed it, and only a few people can approve an app that isn't installed.", do: "Send the note below to the admin. Don't suggest giving the user the wider permission instead, because Salesforce says to hand it out sparingly.", s: "f-use" },
    { q: "You can't find the button to create a connected app", why: "Creating new ones is off by default.", do: "Create an External Client App. Only Salesforce Support can turn the old option back on.", s: "f-new" },
    { q: "The security review failed", why: "The report gives examples of each problem, not every place it occurs.", do: "Search your code for every case of each type, scan again, then resubmit. Allow 2 to 3 more weeks.", s: "f-rev" }
  ],
  message: { to: "Your customer's Salesforce admin", text: "Hi [name],\n\n[Colleague] would like to use [app] with your Salesforce. Salesforce now blocks apps that an admin hasn't installed, so I need your help to switch it on.\n\n1. Ask [colleague] to try connecting once, so the app shows up in your list.\n2. In Setup, open Connected Apps OAuth Usage and find [app name].\n3. Install it.\n4. Under OAuth Policies, set Permitted Users to \"Admin approved users are pre-authorized\".\n5. Assign the profile or permission set that should have access.\n\nIt acts as the signed-in user, so it can't see anything they can't. Our security page is at [link]. I can join a short call if that's easier." },
  unknown: ["Exactly how an External Client App reaches another company's org. Test this in a second org before you promise a date.", "The security review fee. The page says paid apps are charged but doesn't give the amount."],
  sources: [
    { id: "f-use", t: "Salesforce: connected app usage restrictions", u: "https://admin.salesforce.com/blog/2025/get-ready-for-changes-to-connected-app-usage-restrictions", seen: "22 Dec 2026" },
    { id: "f-new", t: "Salesforce: identity changes for Winter '27", u: "https://trailhead.salesforce.com/content/learn/modules/salesforce-architect-certification-maintenance-winter-27/discover-whats-new-with-platform-identity-and-access-management-for-winter-27", seen: "23 Dec 2026" },
    { id: "f-rev", t: "Salesforce: how the security review works", u: "https://developer.salesforce.com/docs/atlas.en-us.packagingGuide.meta/packagingGuide/security_review_how_it_works.htm", seen: "23 Dec 2026" },
    { id: "c-own", t: "Composio: managed or custom auth", u: "https://docs.composio.dev/docs/custom-app-vs-managed-app", seen: "23 Dec 2026" }
  ],
  facts: [ ["The customer's admin must install the app", "\"kind\":\"admin\""], ["New connected apps are off by default", "external client app"], ["Security test takes 3 to 4 weeks", "3.{0,4}4 weeks|\"hi\":4,\"u\":\"wk\"|4.{0,4}6 weeks"] ]
},
{
  id: "notion", also: ["notion.so"], name: "Notion", site: "notion.com", setup: "https://composio.dev/auth",
  summary: "No approval needed to go live. The thing to get right is which pages users share, because the agent sees nothing else.",
  jobs: [
    { id: "use", label: "Read and edit pages the user picks", asks: "A public connection", kind: "none",
      first: { when: "Same day", limit: "Works in any workspace without a listing.", s: "n-list" },
      stages: [], note: "Set the installation scope to Any workspace when you create it. It can't be changed later.", s: "n-list" },
    { id: "list", label: "Appear in Notion's Marketplace", asks: "A public connection, plus a listing", kind: "review",
      first: { when: "Same day", limit: "The connection keeps working while the listing is reviewed.", s: "n-list" },
      stages: [ { t: "Listing review", lo: 5, hi: 10, u: "bd", s: "n-list" } ],
      note: "Helps people find you. It isn't needed to connect them.", s: "n-list" }
  ],
  split: {"agent": ["Write the line that tells users which pages to pick", "Draft the Marketplace listing", "Test what your agent says when it can't see a page"], "you": ["Sign in and create the connection", "Choose Any workspace, which you can't undo", "Submit the listing"]},
  tried: [{"t": "Opened Notion's connection page without signing in", "r": "Stopped at sign-in."}, {"t": "Read the OAuth settings file for Notion's MCP server", "r": "It advertises automatic registration. That's for Notion's own MCP server, not for the public connection in this guide."}],
  steps: [
    { t: "Create a public connection and choose Any workspace", d: "If you choose specific workspaces you can't change it afterwards, and you'll have to start again.", who: "You", min: [10, 15], s: "n-list" },
    { t: "Add Composio's redirect address", d: "Copy it from your auth config so the two match exactly, then paste the client ID and secret back into Composio.", who: "You", min: [5, 10], s: "c-cfg" },
    { t: "Tell users which pages to pick, before they connect", d: "The agent sees only what they share. One line on the connect screen saves a support ticket.", who: "An AI agent can draft it", min: [10, 15], s: "n-auth" },
    { t: "Test with a page you didn't share", d: "Make sure your agent says it can't see the page, instead of saying the page doesn't exist.", who: "You", min: [10, 20], s: "n-auth" },
    { t: "Prepare the listing and submit it", d: "Name, description, category, images and logo. You can't edit it while it's being reviewed.", who: "An AI agent can draft it", min: [45, 90], s: "n-list", jobs: ["list"] }
  ],
  blockers: [
    { q: "The agent says the workspace is empty", why: "The user connected but didn't share any pages, or shared the wrong ones.", do: "Ask them to connect again and pick the parent page. Send the note below.", s: "n-auth" },
    { q: "It works for one person but not their teammate", why: "Each person has to authorise the connection for themselves.", do: "Send every teammate their own connect link.", s: "n-pub" },
    { q: "Someone outside your chosen workspaces can't install it", why: "The installation scope was set to specific workspaces, and it's fixed.", do: "Create a new connection with Any workspace, swap the credentials in Composio, and ask existing users to reconnect.", s: "n-list" }
  ],
  message: { to: "A user about to connect Notion", text: "When you connect Notion, you'll be asked which pages [app] can use.\n\nPick: [the parent page or database it needs]\nPages inside it are included. Everything else stays private, and [app] won't be able to see it.\n\nMissed one? Connect again and add it. Your teammates each need to connect their own account." },
  unknown: ["Nothing that would change your plan."],
  sources: [
    { id: "n-list", t: "Notion: list on the Marketplace", u: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/marketplace-listing", seen: "23 Dec 2026" },
    { id: "n-auth", t: "Notion: authorization", u: "https://developers.notion.com/docs/authorization", seen: "23 Dec 2026" },
    { id: "n-pub", t: "Notion: public integrations", u: "https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview", seen: "23 Dec 2026" },
    { id: "c-cfg", t: "Composio: custom auth configs", u: "https://docs.composio.dev/docs/custom-auth-configs", seen: "23 Dec 2026" }
  ],
  facts: [ ["No listing needed to go live", "optional|(isn't|not) (needed|required)|without (a |being )?list"], ["Listing review takes 5 to 10 business days", "5.{0,4}10 business days|\"lo\":5,\"hi\":10"], ["Users choose which pages to share", "(share|pick|select|choose|grant)[^.]{0,40}pages?|pages?[^.]{0,40}(share|pick|select|choose)"] ]
},
{
  id: "github", also: ["docs.github.com"], name: "GitHub", site: "github.com", setup: "https://composio.dev/auth/github",
  summary: "GitHub reviews nothing. But new organisations block outside OAuth apps by default, so company code still needs an owner's yes.",
  jobs: [
    { id: "user", label: "Act as the user", asks: "OAuth app, repo scope", kind: "admin",
      first: { when: "Same day for personal repositories", limit: "For company repositories, an organisation owner has to approve the app first. New organisations have that restriction on.", s: "t-org" },
      stages: [ { t: "Organisation owner approves", s: "t-org" } ],
      note: "The repo scope covers every repository the user can reach, code included. Security teams notice.", s: "t-dif" },
    { id: "bot", label: "Work alone on chosen repositories", asks: "GitHub App, fine-grained permissions", kind: "admin",
      first: { when: "When an owner or repository admin installs it", limit: "The installer picks the exact repositories.", s: "t-dif" },
      stages: [ { t: "Owner or repository admin installs", s: "t-dif" } ],
      note: "GitHub generally prefers this kind of app, and it can run with no user present.", s: "t-dif" }
  ],
  split: {"agent": ["Fill in and submit the registration form once you've signed in", "Write the note to the organisation owner", "Work out the fewest permissions you need"], "you": ["Sign in to GitHub", "Copy the secret into Composio yourself", "Get the customer's owner to approve it"]},
  tried: [{"t": "Opened GitHub's new OAuth app form without signing in", "r": "Stopped at sign-in."}, {"t": "Opened the same form signed in, and read every field without submitting", "r": "Two settings aren't in Composio's GitHub guide: up to 10 redirect addresses, and tokens that expire, ticked by default. The second one becomes compulsory for new apps on 5 January 2027."}, {"t": "Registered a real test app", "r": "GitHub created it at once, with no review. Once a person had signed in, the agent filled in and submitted the form. We stopped before making a secret, so no connection has been completed."}, {"t": "Opened its consent screen", "r": "Users see the app's owner, \"created less than a day ago\", \"fewer than 10 GitHub users\", and that they'll be sent to backend.composio.dev."}, {"t": "Used the older redirect address from Composio's Gmail guide", "r": "GitHub refused: the address isn't associated with this application. The two sides must match exactly."}],
  steps: [
    { t: "Choose the kind of app first", d: "Acting for a person who is present: OAuth app. Running alone on certain repositories: GitHub App. Changing later means everyone reconnects.", who: "You", min: [10, 20], s: "t-dif" },
    { t: "Register it under your organisation, not your own account", d: "If it belongs to one engineer, it leaves when they do.", who: "You", min: [5, 10] },
    { t: "Add Composio's redirect address and copy the credentials back", d: "Composio's GitHub guide shows each click. The consent screen shows this address's domain to users, so they'll see backend.composio.dev. To show your own, use a page on your domain that forwards to Composio.", who: "You", min: [5, 10], s: "c-git" },
    { t: "Leave \"Expire user access tokens\" on", d: "It's already ticked. Sign-ins last eight hours and renew in the background. For apps registered from 5 January 2027, GitHub removes the choice. Connect a test account and check that it still works the next day.", who: "You", min: [5, 15], s: "t-exp" },
    { t: "Test with a repository that belongs to an organisation", d: "Your own repositories will work at once and hide the problem your customers will hit.", who: "You", min: [10, 20], s: "t-org" },
    { t: "Send the owner note before the user connects", d: "Members can request approval, and owners get notified. A note explaining why makes a yes more likely.", who: "Customer's admin", min: [5, 10], s: "t-org" }
  ],
  blockers: [
    { q: "The user connected, but company repositories are missing", why: "The organisation restricts OAuth apps and an owner hasn't approved yours.", do: "Have the user request approval, then send the note below to an owner.", s: "t-org" },
    { q: "The connection works, then dies later the same day", why: "New apps give tokens that last eight hours. If nothing renews them, the connection stops.", do: "Reconnect one account and test it again after eight hours. If it dies again, the token isn't being renewed, so raise it with Composio.", s: "t-exp" },
    { q: "The security team says the access is too wide", why: "An OAuth app with the repo scope reaches everything that user can reach.", do: "Offer a GitHub App limited to named repositories. Confirm your Composio setup supports it first.", s: "t-dif" },
    { q: "The agent runs out of requests", why: "OAuth apps share the user's own limit of 5,000 requests an hour.", do: "Cache what you've read and batch calls. For heavy use, a GitHub App's limit grows with its installs.", s: "t-dif" }
  ],
  message: { to: "An owner of your customer's GitHub organisation", text: "Hi [name],\n\n[Colleague] has asked to use [app] with [organisation]'s repositories. GitHub blocks outside apps until an owner approves them, so there should be a request waiting for you in your organisation settings.\n\nIt will act as [colleague], so it can only reach what they can already reach.\nIt asks for: [scopes]\nWe use it to: [one sentence]\nWe [do / do not] store code. [Retention detail]\n\nIf you'd rather limit it to certain repositories, tell me which ones and I'll look at how we can do that." },
  unknown: ["Whether Composio's GitHub toolkit accepts GitHub App credentials. Its docs describe OAuth apps only, so ask before you choose the second route.", "Whether Composio renews GitHub's eight-hour tokens without help. Its GitHub guide doesn't mention them, and we haven't tested it."],
  sources: [
    { id: "t-org", t: "GitHub: OAuth app access restrictions", u: "https://docs.github.com/en/organizations/managing-oauth-access-to-your-organizations-data/about-oauth-app-access-restrictions", seen: "23 Dec 2026" },
    { id: "t-exp", t: "GitHub: new apps require expiring user tokens", u: "https://blog.github.com/changelog/2026-12-04-require-expiring-user-tokens-for-new-github-apps-and-oauth-apps-ga-ga/", seen: "24 Dec 2026" },
    { id: "t-dif", t: "GitHub: GitHub Apps and OAuth apps compared", u: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/differences-between-github-apps-and-oauth-apps", seen: "28 Oct 2026" },
    { id: "c-git", t: "Composio: GitHub OAuth guide", u: "https://composio.dev/auth/github", seen: "23 Dec 2026" }
  ],
  facts: [ ["Organisation owners must approve OAuth apps", "owner|org(anization)? admin"], ["GitHub App or OAuth app is the main choice", "github app"], ["New apps give tokens that expire after eight hours", "(eight|8)[ -]?hours?|expiring (user )?(access )?token|tokens? (that )?expire"], ["No provider review", "no (provider |github )?review|reviews nothing|(doesn't|does not) review|without (a |any )?review"] ]
},
{
  id: "linkedin", also: ["developer.linkedin.com"], name: "LinkedIn", site: "linkedin.com", setup: "https://composio.dev/auth",
  summary: "Posting is open to everyone. Almost everything else people ask agents to do needs a partnership, and some of it is closed.",
  jobs: [
    { id: "post", label: "Post for the user", asks: "w_member_social", kind: "none",
      first: { when: "Same day", limit: "Add the Share on LinkedIn product to your app. No special approval.", s: "l-acc" },
      stages: [], note: "Sign-in with basic profile and email is open to everyone too.", s: "l-acc" },
    { id: "data", label: "Use Sales Navigator, ads or hiring data", asks: "Partner permissions", kind: "partner",
      first: { when: "Only after LinkedIn accepts you", limit: "There's no limited version to start with.", s: "l-acc" },
      stages: [ { t: "Partner application", s: "l-acc" } ],
      note: "LinkedIn publishes no review time. Don't put a launch date on this one.", s: "l-acc" }
  ],
  split: {"agent": ["Check your feature against the open list", "Draft the partner application", "Write the honest reply to customers"], "you": ["Sign in and create the app", "Decide whether to apply for a partnership", "Tell customers what isn't possible"]},
  tried: [{"t": "Opened LinkedIn's new-app page without signing in", "r": "Stopped at LinkedIn's developer sign-in."}],
  steps: [
    { t: "Check your feature against the open list", d: "Sign-in, basic profile, email and posting are open. If your feature needs anything else, treat it as a partnership.", who: "You", min: [10, 15], s: "l-acc" },
    { t: "Create the app and add the Share on LinkedIn product", d: "The posting permission doesn't exist on your app until the product is added.", who: "You", min: [15, 25], s: "l-acc", jobs: ["post"] },
    { t: "Add Composio's redirect address and match the permissions", d: "Your app must have every permission your auth config asks for, or the connection fails.", who: "You", min: [10, 15], s: "c-lin", jobs: ["post"] },
    { t: "Take the feature off the launch plan", d: "Tell your team and customers now. Finding out in launch week is worse.", who: "You", min: [15, 30], s: "l-acc", jobs: ["data"] },
    { t: "Apply to the right partner programme", d: "Ads, Sales Navigator and hiring each have their own. Apply through the one that matches your main use.", who: "You", min: [60, 180], s: "l-acc", jobs: ["data"] }
  ],
  blockers: [
    { q: "The connection fails with a permission error", why: "Your auth config asks for a permission your LinkedIn app doesn't have, or two that can't be used together.", do: "Match the list exactly. Posting and organisation-admin permissions can't share one request, so split them into two apps.", s: "c-lin" },
    { q: "A customer wants the agent to read their inbox or activity", why: "The compliance permissions are closed. You can't request them.", do: "Say no early and offer what is open. Don't suggest a browser tool that signs in as them.", s: "l-acc" },
    { q: "You see \"too many requests\" errors", why: "Composio's shared LinkedIn app has a strict limit across all its users.", do: "Move to your own LinkedIn app before launch.", s: "c-lin" }
  ],
  message: { to: "A customer asking for something LinkedIn doesn't allow", text: "Hi [name],\n\nI looked into whether [app] can [read your LinkedIn messages / pull Sales Navigator lists]. LinkedIn keeps that access for approved partners, and we aren't one today, so I don't want to give you a date I can't stand behind.\n\nWhat we can do now: draft posts and publish them to your profile when you approve them.\n\nIf the other part is what you need most, tell me how you'd use it. It would help us decide whether to apply." },
  unknown: ["How long a partner application takes, and how many are accepted. LinkedIn publishes neither on this page."],
  sources: [
    { id: "l-acc", t: "LinkedIn: getting access to APIs", u: "https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access", seen: "16 Dec 2026" },
    { id: "c-lin", t: "Composio: LinkedIn toolkit", u: "https://docs.composio.dev/toolkits/linkedin", seen: "23 Dec 2026" }
  ],
  facts: [ ["Posting is open without approval", "w_member_social|share on linkedin"], ["Other data needs partner approval", "\"kind\":\"partner\""], ["No published review time", "(no|any) (published|stated|official)[^.]{0,20}(time|review)|(not|doesn't|neither|never|no)[^.]{0,30}(publish|state|give)"] ]
}
];
/* What changed when guidance was checked. "was" is what an earlier draft of this project said. */
globalThis.CHECKS = [
  { app: "gmail", v: "Corrected", was: "Paste Composio's redirect address into Google.", now: "Use your own domain and forward to Composio. Google can't verify composio.dev for you.", u: "https://composio.dev/auth/googleapps" },
  { app: "gmail", v: "Corrected", was: "Allow 1 to 10 weeks.", now: "Google publishes 2 to 3 business days, 10 business days and 6 weeks, depending on the permission. It gives no time for the audit.", u: "https://support.google.com/cloud/answer/13463817?hl=en" },
  { app: "slack", v: "Corrected", was: "Up to 10 weeks.", now: "That's only the second stage. A first check of up to 10 business days comes before it.", u: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide" },
  { app: "slack", v: "Added", was: "Nothing about who can apply.", now: "You need 10 active workspaces before you can submit.", u: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide" },
  { app: "slack", v: "Added", was: "The 10 workspaces, but not the penalty.", now: "Submit too early and you can't try again for 30 days. Our own agent found this one.", u: "https://docs.slack.dev/changelog/2026/11/02/slack-marketplace-submission-criteria" },
  { app: "hubspot", v: "Added", was: "Works on day one.", now: "It does, until 25 installs.", u: "https://community.hubspot.com/t/new-marketplace-distribution-app-install-limits/139886" },
  { app: "outlook", v: "Corrected", was: "Every customer's admin has to approve.", now: "Only for certain permissions. Reading mail is on Microsoft's list. Sending isn't.", u: "https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/manage-app-consent-policies" },
  { app: "github", v: "Corrected", was: "Instant, no approval.", now: "True for your own code. New organisations need an owner to approve OAuth apps.", u: "https://docs.github.com/en/organizations/managing-oauth-access-to-your-organizations-data/about-oauth-app-access-restrictions" },
  { app: "github", v: "Added", was: "Nothing about tokens. We only found this by opening the real form.", now: "New apps give tokens that last eight hours. From 5 January 2027 you can't turn that off.", u: "https://blog.github.com/changelog/2026-12-04-require-expiring-user-tokens-for-new-github-apps-and-oauth-apps-ga-ga/" },
  { app: "github", v: "Tested", was: "", now: "We registered a real app. GitHub created it at once, with no review." },
  { app: "github", v: "Tested", was: "", now: "The consent screen shows users backend.composio.dev, so your own app doesn't fully hide Composio unless you forward through your own domain." },
  { app: "github", v: "Tested", was: "", now: "Composio's older redirect address, still in its Gmail guide, fails when the app was registered with the newer one." },
  { app: "salesforce", v: "Added", was: "Nothing about which kind of app to create.", now: "New connected apps are off by default. Create an External Client App.", u: "https://trailhead.salesforce.com/content/learn/modules/salesforce-architect-certification-maintenance-winter-27/discover-whats-new-with-platform-identity-and-access-management-for-winter-27" },
  { app: "gmail", v: "Not verified", was: "", now: "How long Google's security audit takes, and what it costs." },
  { app: "salesforce", v: "Not verified", was: "", now: "Whether an External Client App works in another company's org without extra packaging." },
  { app: "github", v: "Not verified", was: "", now: "Whether Composio accepts GitHub App credentials. Its docs describe OAuth apps only." }
];
/* Names only. Nobody has checked these yet. */
globalThis.QUEUE = "X,Google Calendar,Google Drive,Google Sheets,Google Docs,Google Ads,Google Analytics,YouTube,Microsoft Teams,OneDrive,SharePoint,Dynamics 365,Jira,Confluence,Trello,Bitbucket,GitLab,Linear,Asana,ClickUp,Monday.com,Airtable,Smartsheet,Basecamp,Wrike,Zoom,Webex,Calendly,Loom,Discord,Intercom,Zendesk,Freshdesk,Front,Gorgias,Help Scout,Zoho CRM,Pipedrive,Close,Copper,Attio,Outreach,Salesloft,Apollo,Gong,Facebook Pages,Instagram,WhatsApp Business,TikTok,Pinterest,Reddit,Snapchat Ads,Stripe,Square,PayPal,QuickBooks,Xero,FreshBooks,Ramp,Brex,Gusto,BambooHR,Rippling,Workday,Greenhouse,Lever,Shopify,WooCommerce,BigCommerce,Etsy,Amazon Seller Central,eBay,Mailchimp,Klaviyo,ActiveCampaign,Constant Contact,Typeform,SurveyMonkey,Webflow,WordPress.com,Contentful,Figma,Canva,Miro,Dropbox,Box,DocuSign,PandaDoc,PagerDuty,Sentry,Spotify,Strava".split(",");
