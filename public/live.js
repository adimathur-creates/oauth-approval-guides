/* Two guides exactly as the agent wrote them on the public site. Only the "Checked afterwards" note was added. */
globalThis.LIVE = {
 "zoom": {
  "at": "2026-12-24",
  "secs": 173,
  "guide": {
   "id": "zoom",
   "name": "Zoom",
   "site": "zoom.us",
   "summary": "Zoom requires apps for external users to pass review before activation, responding to submissions within 5 business days. The biggest trap is domain verification for your OAuth redirect URL, which requires forwarding from your own domain to Composio.",
   "jobs": [
    {
     "id": "user",
     "label": "Act for one Zoom user",
     "asks": "View and manage user meetings",
     "kind": "audit",
     "first": {
      "when": "After approval",
      "limit": "Users outside your Zoom account cannot add the app",
      "s": "p11"
     },
     "stages": [
      {
       "t": "App review submission response",
       "s": "p10",
       "lo": 5,
       "hi": 5,
       "u": "bd"
      },
      {
       "t": "Submission completeness and branding review",
       "s": "p9"
      },
      {
       "t": "Functionality, usability, and compliance review",
       "s": "p9"
      },
      {
       "t": "Security review and audit",
       "s": "p4"
      }
     ],
     "note": "User-managed app where individual users add and manage the app, accessing only their authorized data.",
     "s": "p18"
    },
    {
     "id": "admin",
     "label": "Manage an organization's Zoom account",
     "asks": "View and manage user meetings",
     "kind": "audit",
     "first": {
      "when": "After approval",
      "limit": "Users outside your Zoom account cannot add the app",
      "s": "p11"
     },
     "stages": [
      {
       "t": "App review submission response",
       "s": "p10",
       "lo": 5,
       "hi": 5,
       "u": "bd"
      },
      {
       "t": "Submission completeness and branding review",
       "s": "p9"
      },
      {
       "t": "Functionality, usability, and compliance review",
       "s": "p9"
      },
      {
       "t": "Security review and audit",
       "s": "p4"
      }
     ],
     "note": "Admin-managed app where account admins add and manage the app to access user data on their account.",
     "s": "p18"
    },
    {
     "id": "rtms",
     "label": "Stream live meeting audio",
     "asks": "meeting:read:meeting_audio, webinar:read:audio",
     "kind": "audit",
     "first": {
      "when": "After approval",
      "limit": "Users outside your Zoom account cannot add the app",
      "s": "p11"
     },
     "stages": [
      {
       "t": "App review submission response",
       "s": "p10",
       "lo": 5,
       "hi": 5,
       "u": "bd"
      },
      {
       "t": "Submission completeness and branding review",
       "s": "p9"
      },
      {
       "t": "Functionality, usability, and compliance review",
       "s": "p9"
      },
      {
       "t": "Security review and audit",
       "s": "p4"
      }
     ],
     "note": "Requires purchasing developer pack credits before Zoom will approve the app.",
     "s": "p11"
    }
   ],
   "split": {
    "agent": [
     "Draft step-by-step test plan instructions and list login credentials for reviewers",
     "Draft short and long app descriptions and support documentation",
     "Check that requested scopes are minimal and explain scope descriptions",
     "Fill out technical design security explanations and privacy disclosures"
    ],
    "you": [
     "Create the General app in Zoom App Marketplace and copy Production Client ID and secret into Composio",
     "Set up OAuth redirect forwarding on your own domain and complete domain verification",
     "Purchase developer pack credits if using RTMS features",
     "Accept the Marketplace Developer Agreement, submit for review, and activate the app"
    ]
   },
   "steps": [
    {
     "t": "Create a General app on Zoom Marketplace",
     "d": "Sign in to marketplace.zoom.us as an account owner, admin, or user with Zoom for developers role, navigate to Created Apps, build a General app, and choose Admin-managed or User-managed.",
     "who": "You",
     "min": [
      5,
      10
     ],
     "s": "p18",
     "jobs": []
    },
    {
     "t": "Configure OAuth redirect URL and allow list",
     "d": "Enter your OAuth redirect URL and list all unique redirect URLs in the OAuth allow lists section of the build flow.",
     "who": "You",
     "min": [
      5,
      10
     ],
     "s": "p18",
     "jobs": []
    },
    {
     "t": "Copy Production Client ID and secret into Composio",
     "d": "Copy your Production Client ID and Client Secret from Basic Info into Composio, as first-time review submissions require Production credentials.",
     "who": "You",
     "min": [
      2,
      5
     ],
     "s": "p13",
     "jobs": []
    },
    {
     "t": "Select minimal scopes and write justifications",
     "d": "Add only the required API scopes on the Scopes page, avoiding redundant scopes, and provide a Scope Description explaining why each is needed.",
     "who": "An AI agent can draft it",
     "min": [
      5,
      15
     ],
     "s": "p18",
     "jobs": []
    },
    {
     "t": "Provide support URL and SLA information",
     "d": "Enter a support URL in App Listing that includes your support team's hours of operation and First Response SLA for end users.",
     "who": "An AI agent can draft it",
     "min": [
      10,
      20
     ],
     "s": "p13",
     "jobs": []
    },
    {
     "t": "Purchase developer pack credits for RTMS",
     "d": "Buy developer pack credits, which are required before Zoom will approve an app using Realtime Media Streams.",
     "who": "You",
     "min": [
      5,
      15
     ],
     "s": "p11",
     "jobs": [
      "rtms"
     ]
    },
    {
     "t": "Verify domain ownership for OAuth redirect",
     "d": "Zoom checks that you own the redirect domain, so use a redirect address on your domain forwarding to Composio and verify it using DNS TXT record, HTML file upload, meta tag, or Zoom Support.",
     "who": "You",
     "min": [
      15,
      30
     ],
     "s": "p15",
     "jobs": []
    },
    {
     "t": "Submit for review and activate app",
     "d": "Review dynamic required fields, link your test plan, accept the Marketplace Developer Agreement, submit for review, and activate the app after approval.",
     "who": "You",
     "min": [
      10,
      20
     ],
     "s": "p3",
     "jobs": []
    }
   ],
   "blockers": [
    {
     "q": "Domain validation fails during app submission",
     "why": "Zoom performs domain verification on callback URLs and you cannot verify domain ownership on backend.composio.dev.",
     "do": "Use a redirect URL on your own domain that forwards to Composio and verify it via DNS TXT, HTML file, meta tag, or Zoom Support post.",
     "s": "p15"
    },
    {
     "q": "App is rejected for insufficient test plan or wrong Client ID",
     "why": "Reviewers reject initial submissions that lack step-by-step scope test instructions, test credentials, or use Development Client ID instead of Production Client ID.",
     "do": "Use your Production Client ID for first-time submissions, link a step-by-step test plan in Release Notes, and provide test credentials.",
     "s": "p13"
    },
    {
     "q": "External users cannot authorize the app after approval",
     "why": "If you chose manual activation, the app remains in Active for internal only status after passing review.",
     "do": "Sign into Created Apps in the Zoom App Marketplace and select Activate.",
     "s": "p16"
    }
   ],
   "message": {
    "to": "Zoom Marketplace Review Team or Customer's Zoom Admin",
    "text": "Hi [Reviewer / Admin], we are requesting approval for [App Name] using [Production Client ID / Admin-managed install]. Our test plan is at [Test Plan URL] and test login credentials are [Email / Password]. Each requested scope is limited to [Core Feature]."
   },
   "unknown": [
    "Exact duration of individual review stages beyond the 5 business day initial response SLA and 48-hour manual domain verification SLA.",
    "Exact API rate limits, user install caps, or warning screens for unapproved apps.",
    "Regional data center restrictions or data residency policies.",
    "Exact expiration lifetimes for OAuth access tokens and refresh tokens."
   ],
   "sources": [
    {
     "id": "p3",
     "t": "Submit apps for review",
     "u": "https://developers.zoom.us/docs/distribute/app-submission/submit-apps-review/"
    },
    {
     "id": "p4",
     "t": "App distribution",
     "u": "https://developers.zoom.us/docs/distribute/"
    },
    {
     "id": "p9",
     "t": "App Review Process",
     "u": "https://developers.zoom.us/docs/distribute/app-review-process/"
    },
    {
     "id": "p10",
     "t": "Developer Blog",
     "u": "https://developers.zoom.us/blog/how-long-does-app-review-take/"
    },
    {
     "id": "p11",
     "t": "Submitting an RTMS app for review",
     "u": "https://developers.zoom.us/docs/rtms/meetings/submit-app-review/"
    },
    {
     "id": "p13",
     "t": "Common reasons for app submission rejection",
     "u": "https://developers.zoom.us/docs/distribute/app-submission/common-rejection-issues/"
    },
    {
     "id": "p15",
     "t": "Verify your domains",
     "u": "https://developers.zoom.us/docs/distribute/app-submission/verify-domains/"
    },
    {
     "id": "p16",
     "t": "App activation",
     "u": "https://developers.zoom.us/docs/distribute/app-submission/app-activation/"
    },
    {
     "id": "p18",
     "t": "Select general app features",
     "u": "https://developers.zoom.us/docs/build-flow/create-oauth-apps/"
    }
   ]
  },
  "checks": [
   {
    "id": 1,
    "verdict": "supported",
    "note": "The page defines user-managed apps as those where individual users add and manage the app.",
    "url": "https://developers.zoom.us/docs/build-flow/create-oauth-apps/"
   },
   {
    "id": 2,
    "verdict": "supported",
    "note": "Approval is required before apps can be added by users outside the account.",
    "url": "https://developers.zoom.us/docs/rtms/meetings/submit-app-review/"
   },
   {
    "id": 3,
    "verdict": "supported",
    "note": "The page states the response time is within 5 business days.",
    "url": "https://developers.zoom.us/blog/how-long-does-app-review-take/"
   },
   {
    "id": 4,
    "verdict": "supported",
    "note": "The page defines admin-managed apps as those where account admins add and manage the app.",
    "url": "https://developers.zoom.us/docs/build-flow/create-oauth-apps/"
   },
   {
    "id": 5,
    "verdict": "supported",
    "note": "Getting the app approved is required before it can be added by external users.",
    "url": "https://developers.zoom.us/docs/rtms/meetings/submit-app-review/"
   },
   {
    "id": 6,
    "verdict": "supported",
    "note": "The page states the response time is within 5 business days.",
    "url": "https://developers.zoom.us/blog/how-long-does-app-review-take/"
   },
   {
    "id": 7,
    "verdict": "supported",
    "note": "The page states developer pack credits are required to get an RTMS app approved.",
    "url": "https://developers.zoom.us/docs/rtms/meetings/submit-app-review/"
   },
   {
    "id": 8,
    "verdict": "supported",
    "note": "App review is required for any app distributed to users outside your account.",
    "url": "https://developers.zoom.us/docs/rtms/meetings/submit-app-review/"
   },
   {
    "id": 9,
    "verdict": "supported",
    "note": "The page states the response time is within 5 business days.",
    "url": "https://developers.zoom.us/blog/how-long-does-app-review-take/"
   },
   {
    "id": 10,
    "verdict": "supported",
    "note": "The page lists TXT, HTML, meta tags, and manual support posts as verification methods.",
    "url": "https://developers.zoom.us/docs/distribute/app-submission/verify-domains/"
   },
   {
    "id": 11,
    "verdict": "supported",
    "note": "Reviewers require Production Client IDs for new apps and test plans in Release Notes.",
    "url": "https://developers.zoom.us/docs/distribute/app-submission/common-rejection-issues/"
   },
   {
    "id": 12,
    "verdict": "supported",
    "note": "Manual activation apps remain 'internal only' until the user selects 'Activate'.",
    "url": "https://developers.zoom.us/docs/distribute/app-submission/app-activation/"
   },
   {
    "id": 13,
    "verdict": "supported",
    "note": "The page details creating a General app and selecting the management type.",
    "url": "https://developers.zoom.us/docs/build-flow/create-oauth-apps/"
   },
   {
    "id": 14,
    "verdict": "supported",
    "note": "The build flow requires both a redirect URL and an allow list of unique URLs.",
    "url": "https://developers.zoom.us/docs/build-flow/create-oauth-apps/"
   }
  ],
  "notes": [
   "The second check questioned 7 of 14 claims in the first draft. The agent corrected or removed them, and this version was checked again.",
   "Checked afterwards: on 10 December 2026 Zoom's marketplace team posted on its forum that a first response takes about 10 days, and the security review about 10 more. The agent doesn't read forums, so plan for that instead of 5 business days."
  ]
 },
 "zoho": {
  "at": "2026-12-24",
  "secs": 117,
  "guide": {
   "id": "zoho",
   "name": "Zoho",
   "site": "zoho.com",
   "summary": "Zoho offers immediate API access through a self-service registration process without a mandatory app review. The main challenge is enabling support for regional data centers to ensure tokens work for all users.",
   "jobs": [
    {
     "id": "read",
     "label": "Agent managing CRM records",
     "asks": "ZohoCRM.modules.ALL, ZohoCRM.settings.ALL, ZohoCRM.users.READ",
     "kind": "none",
     "first": {
      "when": "After registration",
      "limit": "Edition-based API credits and concurrency",
      "s": "p1"
     },
     "stages": [],
     "note": "The pages we read don't mention a review for standard API access",
     "s": "p1"
    }
   ],
   "split": {
    "agent": [
     "Format the client name to avoid special characters",
     "Draft the module scopes required for agent tasks",
     "Identify the correct regional endpoint for the user's data center"
    ],
    "you": [
     "Create a Zoho account and access the Developer Console",
     "Enable Multi DC support in the client settings",
     "Copy the Client ID and Secret into Composio"
    ]
   },
   "steps": [
    {
     "t": "Access API Console",
     "d": "Go to the Zoho Developer Console and click GET STARTED to begin application registration.",
     "who": "You",
     "min": [
      5,
      10
     ],
     "s": "p1",
     "jobs": []
    },
    {
     "t": "Select Client Type",
     "d": "Choose Server-based Applications for your agent to allow secure backend communication.",
     "who": "You",
     "min": [
      1,
      2
     ],
     "s": "p1",
     "jobs": []
    },
    {
     "t": "Enter Mandatory Details",
     "d": "Provide a Client Name, Homepage URL, and the Composio redirect URI.",
     "who": "An AI agent can draft it",
     "min": [
      5,
      10
     ],
     "s": "p1",
     "jobs": []
    },
    {
     "t": "Enable Multi DC Support",
     "d": "Enable Multi DC in the console to allow the app to access user data stored in different regional centers.",
     "who": "You",
     "min": [
      2,
      5
     ],
     "s": "p6",
     "jobs": []
    },
    {
     "t": "Capture Credentials",
     "d": "Copy the Client ID and Client Secret from the Client Secret tab into Composio.",
     "who": "You",
     "min": [
      1,
      2
     ],
     "s": "p3",
     "jobs": []
    },
    {
     "t": "Configure Scopes",
     "d": "Set scopes using the service.module.operation format for the authorization request.",
     "who": "An AI agent can draft it",
     "min": [
      5,
      10
     ],
     "s": "p10",
     "jobs": []
    }
   ],
   "blockers": [
    {
     "q": "Enter a valid client name",
     "why": "The name contains special characters other than underscores or ampersands.",
     "do": "Remove special characters and use only letters, numbers, _, or &.",
     "s": "p1"
    },
    {
     "q": "Token is invalid for specific regions",
     "why": "Zoho uses regional data centers and tokens are not shared between them.",
     "do": "Enable Multi DC support in the developer console.",
     "s": "p4"
    },
    {
     "q": "TOO_MANY_REQUESTS error",
     "why": "The app has exceeded the concurrency or sub-concurrency limits for the Zoho edition.",
     "do": "Reduce concurrent requests or upgrade the Zoho CRM edition.",
     "s": "p13"
    }
   ],
   "message": {
    "to": "Customer's admin",
    "text": "Please authorize our agent to connect to Zoho CRM via [Composio redirect URL]. This will enable the agent to manage leads and settings with these permissions: [List of scopes]."
   },
   "unknown": [
    "Every review stage and the time the provider publishes for it",
    "Whether the provider checks that you own the redirect domain",
    "Minimum installs or partner account requirements before submission",
    "Admin triggers for specific sensitive permissions"
   ],
   "sources": [
    {
     "id": "p1",
     "t": "Register Client with Zoho | Online Help - Zoho CRM",
     "u": "https://www.zoho.com/crm/developer/docs/api/v6/register-client.html"
    },
    {
     "id": "p3",
     "t": "Register Your App | OAuth 2.0 - Zoho",
     "u": "https://www.zoho.com/accounts/protocol/oauth-setup.html"
    },
    {
     "id": "p4",
     "t": "Client-based Apps - Overview | OAuth 2.0 - Zoho",
     "u": "https://www.zoho.com/accounts/protocol/oauth/javascript-applications.html"
    },
    {
     "id": "p6",
     "t": "Server-based Application - OAuth | Zoho Accounts",
     "u": "https://www.zoho.com/accounts/protocol/oauth/web-server-applications.html"
    },
    {
     "id": "p10",
     "t": "Scope | Developer OAuth 2.0 - Zoho",
     "u": "https://www.zoho.com/accounts/protocol/oauth/scope.html"
    },
    {
     "id": "p13",
     "t": "Limits - API | Online Help - Zoho CRM",
     "u": "https://www.zoho.com/crm/developer/docs/api/v6/api-limits.html"
    }
   ]
  },
  "checks": [
   {
    "id": 1,
    "verdict": "unclear",
    "note": "The cited page does not mention API credits or concurrency limits.",
    "url": "https://www.zoho.com/crm/developer/docs/api/v6/register-client.html"
   },
   {
    "id": 2,
    "verdict": "supported",
    "note": "",
    "url": "https://www.zoho.com/crm/developer/docs/api/v6/register-client.html"
   },
   {
    "id": 3,
    "verdict": "supported",
    "note": "",
    "url": "https://www.zoho.com/accounts/protocol/oauth/javascript-applications.html"
   },
   {
    "id": 4,
    "verdict": "supported",
    "note": "",
    "url": "https://www.zoho.com/crm/developer/docs/api/v6/api-limits.html"
   },
   {
    "id": 5,
    "verdict": "supported",
    "note": "",
    "url": "https://www.zoho.com/crm/developer/docs/api/v6/register-client.html"
   },
   {
    "id": 6,
    "verdict": "supported",
    "note": "",
    "url": "https://www.zoho.com/crm/developer/docs/api/v6/register-client.html"
   },
   {
    "id": 7,
    "verdict": "supported",
    "note": "",
    "url": "https://www.zoho.com/crm/developer/docs/api/v6/register-client.html"
   },
   {
    "id": 8,
    "verdict": "supported",
    "note": "",
    "url": "https://www.zoho.com/accounts/protocol/oauth/web-server-applications.html"
   },
   {
    "id": 9,
    "verdict": "supported",
    "note": "",
    "url": "https://www.zoho.com/accounts/protocol/oauth-setup.html"
   },
   {
    "id": 10,
    "verdict": "supported",
    "note": "",
    "url": "https://www.zoho.com/accounts/protocol/oauth/scope.html"
   }
  ],
  "notes": [
   "The second check questioned 2 of 10 claims in the first draft. The agent corrected or removed them, and this version was checked again."
  ]
 }
};
