export const PAGE_SLUGS = [
  "about",
  "terms",
  "privacy",
  "cookies",
  "safety",
  "community-guidelines",
  "advertise",
] as const;

export type PageSlug = (typeof PAGE_SLUGS)[number];

export type PageCopy = {
  slug: PageSlug;
  title: string;
  description: string;
  body: string;
};

const DISCLAIMER =
  "This page is an operational template, not legal advice and not a certification of compliance. A qualified lawyer should adapt it to your company, product, and jurisdiction before a public launch.";

export const DEFAULT_PAGES: PageCopy[] = [
  {
    slug: "about",
    title: "About Aether",
    description: "What this random live video chat service is, how matching works, and what we refuse to do.",
    body: `## Our purpose

Aether is a random 1-to-1 live video chat service. Two people who are online at the same time can meet through their camera and microphone, talk for as long as they choose, then skip or leave. There is no public profile wall, no follower graph, and no group room.

We built the product for short, human conversations: curiosity, language practice, a laugh with a stranger, or simply seeing another face on an ordinary day. The design is intentionally small. One partner at a time. Clear controls. A live count of people actually connected — not a marketing number.

## How a conversation starts

You choose how you describe your gender, or you prefer not to say. You optionally choose who you would like to meet. We try to honor that preference first. If nobody matching it is waiting after a short, configurable interval, we connect you with another compatible person who is online. We do not promise that any gender will be available, and we do not steer matches based on hidden quotas.

You never have to create an account for the core chat. An anonymous session is created so that skip, report, block, and safety tools can work.

## How video actually travels

Live video and audio are sent with WebRTC, typically peer-to-peer between the two browsers. Aether’s servers exchange signaling data (offers, answers, and network candidates) so the browsers can find each other. We do not record calls, we do not keep a video archive, and we do not replay conversations.

On some phone networks a relay (TURN) is required so the two devices can connect. That relay still does not store your media as a product feature.

## Safety is part of the product

Random video only works if people can leave and report. Skip, end, report, and block live on the video screen. Moderators can review reports and restrict a device session. Community guidelines apply even when the other person “agrees” to break them.

## What we will not do

- Store or sell recordings of your calls
- Invent the number of people online
- Place fake ads or generate fake clicks
- Claim a legal certification we do not have
- Build tools whose purpose is to evade moderation

## Editorial note

${DISCLAIMER}

If you operate this software, replace contact details, company identity, and jurisdiction-specific language before you invite the public.`,
  },
  {
    slug: "terms",
    title: "Terms of Use",
    description: "The contract between you and the operator of this random video chat service.",
    body: `Last updated: 27 August 2026

${DISCLAIMER}

## 1. Agreement

These Terms of Use (“Terms”) govern access to and use of the website, applications, and live video matching service (the “Service”). By visiting the site, starting a chat, submitting a report, or using any related feature, you agree to these Terms, the Privacy Policy, the Cookie information page, and the Community Guidelines.

If you do not agree, do not use the Service.

The operator may update these Terms. The “Last updated” date will change when that happens. Continued use after an update means you accept the revised Terms, except where applicable law requires a different process.

## 2. Who may use the Service

You must be old enough to consent to live video communication under the laws that apply to you. The Service is not directed at children. You may not use the Service if you are prohibited from doing so by law, by a ban or restriction we have applied, or by a court order.

You are responsible for the device, browser, camera, microphone, and network you use. Mobile carriers, public Wi‑Fi, and firewalls can affect whether a live call connects.

## 3. The Service, described honestly

The Service matches two currently available sessions for live 1-to-1 video. Matching is random within the rules described on the site, including optional gender preference and a fallback if that preference cannot be met after a waiting period.

We do not guarantee:

- that another person will be online
- that your preferred gender will be available
- that a call will connect on every network
- uninterrupted, error-free, or perpetual operation

We may refuse, throttle, interrupt, or discontinue matching for maintenance, abuse, capacity, or legal reasons.

## 4. Anonymous sessions

The core chat does not require a traditional account. We assign an anonymous session so that matchmaking, blocks, reports, and bans can function. That session may be stored in a browser cookie and, where implemented, a durable device identifier in local storage so that a ban cannot be bypassed by a simple refresh.

You are responsible for activity that occurs through your session and device. Do not share a device that is logged into a session you do not control if you wish to avoid that person’s conduct being associated with you.

## 5. Acceptable use

You agree that you will not:

- harass, threaten, stalk, or degrade another person
- display sexual content, nudity, or sexual activity
- involve a minor in any way, including lying about age
- use hate speech, slurs, or targeted abuse
- spam, scam, phish, or impersonate others
- record, screenshot for abuse, or distribute another person’s image without a lawful basis
- attempt to disrupt signaling, matchmaking, or another user’s session
- probe, scan, or circumvent security or moderation
- use automated clients, bots, or scripts to join queues at scale
- upload malware or attempt unauthorized access

We may remove access immediately when we reasonably believe these rules, the Community Guidelines, or the law have been violated.

## 6. Reports, blocks, and bans

You may report and block the other person from the video screen. Reports are reviewed as staffing allows. We may restrict or permanently ban a session or device identifier. A ban is intended to survive ordinary cookie clearing when a device identifier is present.

We may also restrict sessions that file false or abusive reports.

You have no right to a particular match, to continued access, or to a detailed explanation of a moderation decision beyond what we choose to provide.

## 7. Intellectual property

The Service’s name, layout, software, and original copy are owned by the operator or its licensors. You receive a limited, revocable, non-transferable permission to use the Service for personal, lawful live conversation. You may not copy, scrape, reverse engineer, or commercially exploit the Service except as allowed by mandatory law.

You retain rights in your own live performance. By using the Service you grant only the ephemeral transmission necessary to deliver the call to the other participant and any technical relays required to complete that transmission.

## 8. Third-party networks and browsers

The Service depends on browsers, operating systems, STUN/TURN providers, and your internet provider. Those parties have their own terms. Outages or policy changes outside our control may affect calls.

## 9. Disclaimers

THE SERVICE IS PROVIDED “AS IS” AND “AS AVAILABLE.” TO THE MAXIMUM EXTENT PERMITTED BY LAW, THE OPERATOR DISCLAIMS WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, AND NON-INFRINGEMENT, AND ANY WARRANTY ARISING FROM COURSE OF DEALING.

Live strangers can behave badly. We provide tools; we do not supervise every conversation in real time.

## 10. Limitation of liability

TO THE MAXIMUM EXTENT PERMITTED BY LAW, THE OPERATOR WILL NOT BE LIABLE FOR INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, EXEMPLARY, OR PUNITIVE DAMAGES, OR FOR LOST PROFITS, DATA, GOODWILL, OR DEVICE DAMAGE, EVEN IF ADVISED OF THE POSSIBILITY.

THE OPERATOR’S TOTAL LIABILITY FOR ANY CLAIM ARISING OUT OF THE SERVICE WILL NOT EXCEED THE GREATER OF ONE HUNDRED US DOLLARS (US $100) OR THE AMOUNT YOU PAID THE OPERATOR FOR THE SERVICE IN THE THREE MONTHS BEFORE THE CLAIM (OFTEN ZERO).

Some jurisdictions do not allow certain limitations. In those places, our liability is limited to the maximum permitted.

## 11. Indemnity

You will defend and indemnify the operator and its people against claims, damages, and reasonable legal fees arising from your use of the Service, your content or conduct, or your violation of these Terms or the law, except to the extent a claim is caused by our willful misconduct.

## 12. Termination

You may stop using the Service at any time. We may suspend or terminate access, including by banning a session or device, with or without notice, where we believe it is necessary for safety, abuse, or legal compliance.

Provisions that by their nature should survive (including bans, intellectual property, disclaimers, liability limits, and indemnity) will survive.

## 13. Governing law

These Terms are intended to be governed by the laws of the operator’s principal place of business, excluding conflict-of-law rules, unless a mandatory consumer law says otherwise. Courts in that place will have jurisdiction, subject to any non-waivable rights you have as a consumer.

Replace this section with counsel before launch.

## 14. Contact

Questions about these Terms: use the Contact page. Do not use the live video chat to serve legal process.`,
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    description: "How we handle session data, reports, and technical information. Video is not stored.",
    body: `Last updated: 27 August 2026

${DISCLAIMER}

## 1. Who this policy is for

This Privacy Policy explains how the Service processes information when you visit marketing pages, start a live chat, send a contact message, or file a report. It is written for a global audience in plain language. It is not a GDPR/CCPA “certification.”

If you operate this software, appoint a privacy contact, name the legal entity, and map transfers before you collect data from a real public.

## 2. What we do not collect

We do not keep a library of call recordings. We do not intend to store the live video or audio of conversations on our application servers as a product feature. Media is transmitted with WebRTC. A TURN relay, if used, exists to connect difficult networks; it is not offered as a recording service.

We do not display your IP address in the product interface.

## 3. Information we process

Depending on how you use the Service, we may process:

- **Anonymous session identifiers** in an HTTP-only cookie and, where enabled, a device identifier in local storage so bans and blocks remain effective
- **Matchmaking preferences** you submit (your gender selection and who you prefer to meet)
- **Reports** you send, including reason, optional description, timestamps, and the session you reported
- **Blocks** between sessions
- **Moderation records**, including bans, unbans, and admin notes
- **Contact form fields** (name, email, message)
- **Technical logs** such as timestamps, coarse error events, and security signals (for example repeated failed admin logins)
- **Cookie consent choice** stored locally in your browser
- **Admin account data** for people who operate the dashboard (email and a hashed password)

We do not require a legal name or a public profile for chat.

## 4. Why we process it

- To operate matchmaking and live signaling
- To keep the Service safe (reports, blocks, bans, rate limits)
- To answer messages sent through Contact
- To remember essential session state
- To let administrators update public copy and review abuse
- To secure the admin area

If a future advertising or analytics product is added, that purpose must be described here and in the Cookie page before it is switched on. This software does not ship advertising cookies by default.

## 5. Legal bases (where they apply)

Operators in regions that require a “legal basis” typically rely on: performance of a requested service (live chat), legitimate interests in safety and security, consent for non-essential cookies if those are later added, and legal obligation when retaining records of serious abuse. Replace this paragraph with counsel.

## 6. Sharing

We share information with:

- Infrastructure providers (hosting, database, email if you connect it)
- STUN/TURN or other network helpers required to complete a call
- Professional advisers or authorities when the law requires it or when we must protect someone’s safety

We do not sell your personal information as a product. We do not permit a partner to scrape the live video stage for ads.

## 7. International transfers

Servers may be located in a country different from yours. If you operate in the EEA/UK, put in place an appropriate transfer tool before launch.

## 8. Retention

Anonymous sessions, reports, and bans are kept as long as needed for safety and operation. Operators should set a written schedule (for example: reports reviewed within a defined window; banned device identifiers retained while the ban is in force). Contact messages are kept long enough to respond.

Live media is not retained as a call archive.

## 9. Your choices

You may:

- End a chat at any time
- Block or report a partner
- Clear site data (note: a device identifier may remain until you clear site storage; a ban may still apply if we recognize the same device)
- Use the Contact page to ask about access, correction, or deletion where the law gives you those rights

We may refuse a deletion request when we must keep a record to protect others or to comply with law (for example an active ban tied to abuse).

## 10. Children

The Service is not directed at children. If you believe a child is using it, report the session and contact us. We will restrict access when we have actual knowledge of underage use.

## 11. Security

We use signed session cookies, hashed admin passwords, server-side validation, and rate limiting. No method of transmission is perfectly secure. You still choose what you show on camera.

## 12. Changes

We will update this page when our practices change in a material way. Check the date above.

## 13. Contact

Use the Contact page for privacy questions. Identify “Privacy” in the subject line of your message.`,
  },
  {
    slug: "cookies",
    title: "Cookie information",
    description: "Which cookies and local storage keys this service uses, and which it does not.",
    body: `Last updated: 27 August 2026

${DISCLAIMER}

## What a cookie is

A cookie is a small piece of data stored by your browser. Local storage is similar but stays in the browser until you clear site data. This Service uses a small set of essential mechanisms so chat and safety features work. It does not ship advertising or analytics cookies in the default software.

## Essential cookies and storage

### vc_session (HTTP-only cookie)

A signed anonymous session. It lets the server know it is still you while you match, skip, report, or block. It is not a public username.

### admin_session (HTTP-only cookie)

Used only after an administrator signs in. It is not set for ordinary visitors.

### aether-cookie-consent (local storage)

Remembers whether you dismissed the cookie banner. It is not an advertising identifier.

### aether-device-id (local storage)

A random identifier stored on this browser/device so that a moderation ban cannot be bypassed by refreshing the page or dropping the session cookie. If an administrator bans the session, this identifier remains restricted.

### aether-prefs (local storage)

Your last gender and “who I want to meet” choices, so you do not have to repeat Step 1 and Step 2 every visit. You can change them on the video setup screens.

## Duration

Session cookies last according to the cookie’s max-age (anonymous chat sessions are long-lived so you can return). Local storage remains until you clear it for this site or until the browser evicts it.

## What we do not set by default

The default product does not install Google Analytics, Google AdSense, Meta Pixel, or similar advertising cookies. If an operator later adds them, they must:

- update this page with names, purposes, and durations
- update the consent banner so non-essential cookies are optional
- avoid misleading or unlabeled ad placements on the live video stage

## How to control cookies

Every major browser lets you block or delete cookies and clear local storage. If you delete \`vc_session\` but keep \`aether-device-id\`, we may still recognize a banned device. If you delete both, a new session may be created unless other abuse signals apply.

## Contact

Questions: use the Contact page.`,
  },
  {
    slug: "safety",
    title: "Safety center",
    description: "Practical habits for talking to a stranger on live video, plus how to report harm.",
    body: `## Why this page exists

A random person on camera is still a stranger. Most conversations are ordinary. Some are not. These habits reduce risk. They do not make the internet harmless.

## Before you join

- Sit where you are willing to be seen. Assume the other person can screenshot even if we do not provide a record button.
- Remove mail, ID cards, school logos, and street numbers from the background. A virtual background helps.
- Use headphones in a shared house if you do not want others to hear the other person.
- If you are not comfortable, do not start. You do not owe anyone a chat.

## During a chat

- You can skip or end immediately. Silence is allowed. Leaving is allowed.
- Do not share your phone number, home address, workplace, school, social handles, or payment details.
- Do not send money, gift cards, or crypto. Romance and “investment” scripts are common scams.
- If someone asks you to undress, to involve a minor, or to commit a crime, end and report.
- If you feel threatened, end the call, report, and if you are in physical danger call local emergency services. This website is not an emergency service.

## After a chat

Block stops an immediate rematch with that session. Report gives moderators a chance to restrict abusive devices. A ban is meant to stay with the device identifier, not vanish on refresh.

## Reporting well

Choose the closest reason (harassment, sexual content, spam, hate, fake/bot, or other). A short factual description helps. Do not include sexual images in the description field.

## What we moderate

We review reports as capacity allows. We can ban a session/device. We cannot undo a screenshot someone else took. We cannot send the police to an unknown address from a random video chat.

## If you are in crisis

If you are thinking of harming yourself, contact local emergency services or a crisis line in your country. Aether is not a counseling service.

## Operator note

${DISCLAIMER}`,
  },
  {
    slug: "community-guidelines",
    title: "Community guidelines",
    description: "The behavioral rules for live matching. Breaking them can get a device banned.",
    body: `## The standard

Be someone you would accept being randomly matched with. If a behavior would be shocking in a shared café, do not do it here.

## Always required

- Remain clothed. Sexual content, nudity, and sexual activity are not allowed.
- No content involving minors — including lying about age, asking someone’s age in a sexual way, or any sexualized context with a person who might be underage. When unsure, end and report.
- No hate, slurs, or abuse aimed at a person’s identity, origin, religion, disability, or similar characteristics.
- No threats, stalking, or attempts to find someone’s real-world location.
- No spam, bots, fake giveaways, malware links, or impersonation.
- No scams, including romance bait, “help me with a transfer,” or crypto tips.
- Do not try to defeat reports, bans, or rate limits.

## Recording and sharing

Do not record or publish another person without a lawful basis. Many places restrict recording of private communications. The Service does not grant you a license to broadcast someone else’s face.

## Enforcement

We may skip, disconnect, or permanently ban a session or device. Severe or illegal conduct may be preserved in moderation records and, where required, disclosed to authorities.

False reporting to harass someone can also be restricted.

## These rules are not optional

A private “agreement” between two users does not override the law or these guidelines. If the other person asks you to break them, end the chat.

${DISCLAIMER}`,
  },
  {
    slug: "advertise",
    title: "Advertise",
    description: "How legitimate advertising can sit next to original content — without fake ads or click fraud.",
    body: `## A real media surface, later

Aether is structured so a legitimate advertising network (for example a certified display network) can be added after the operator has original policy pages, a contact path, and a privacy/cookie story. Approval by any network is not guaranteed and is not claimed here.

## Where ads may live

Future ad units belong in clearly labeled regions on informational pages (About, FAQ, Safety, and similar) and around — never inside — the live video stage. Users must be able to tell a conversation from an advertisement.

## What we will not implement

- Fake ads, dummy networks, or screenshots pretending to be sold inventory
- Automatic or incentivized clicks
- Misleading buttons that look like “Play,” “Download,” or system dialogs
- Ads that overlay the other person’s video in a way that disguises them as part of the call

## Brand and safety

Advertisers should expect category exclusions around adult content, scams, and anything incompatible with live-video safety. The Community Guidelines still apply to people who arrive from an ad.

## How to talk to the operator

Use the Contact page. Include your company name, the product you want to promote, geographies, and a sample creative. Do not send malware or adult attachments.

## Inventory note

Until a real network is connected, this page is informational only. There is no self-serve buying portal in the default software.

${DISCLAIMER}`,
  },
];
