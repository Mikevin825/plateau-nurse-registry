# DESIGN.md: Plateau Nurse Register

Design system and screen spec for the Plateau Nurse Register (PNR), built for the Nurses and Midwives association, Plateau chapter (NANNM). Written for an AI coding tool working in the React + Vite front end that talks to the Django back end. Read this whole file before changing any UI. When this file and your habits disagree, this file wins.

**Visual reference.** The look is taken from the owner's RANOCODE portfolio hero: a clean white page, lots of space, pill-shaped controls, a frosted floating nav, small mono labels, a bold tight headline with one serif italic green word, soft shadows, and smooth, restrained motion. Everything you need from it is written out below. You do not need the portfolio source.

## 1. What the product is

A digital register of nurses and midwives with online backup. A nurse registers herself, an administrator reviews the application, and an accepted nurse gets a unique digital ID card with an ID number and QR code. Anyone can check a nurse's status on a public verify page using her NANNM ID. Hospital HR staff can see more detail about nurses at their hospital.

The demo and pilot use test data only. Never put real nurse names, photos or licence numbers into mock data, screenshots or seed files.

## 2. Users and devices

| Role | What they do | Typical device |
|---|---|---|
| Public visitor | Verifies a nurse by NANNM ID. No login. | Phone |
| Nurse | Registers, tracks status, views ID card, uploads renewal, fixes a rejected application, and manages profile details and account security. | Phone |
| Hospital HR | Requests access, then (once approved) sees full details of nurses at their hospital and accepts or rejects employment claims. | Phone or laptop |
| Supervisor (may be called moderator) | Reviews nurse applications and HR access requests. Can suspend or revoke a licence status. Cannot delete nurses. | Phone or laptop |
| Super Administrator | Everything a supervisor does, plus permanently delete a nurse, export CSV, view the audit log, create and remove staff accounts. | Laptop, sometimes phone |

Association staff mostly use mobile phones. **Design mobile first.** Every screen must be fully usable at 360px wide before any wider layout is considered. Desktop is an enhancement, not the base.

Do not invent other roles. There is no Field Officer role.

## 3. Design principles

1. **Simple and spacious.** White page, generous space, one idea per section. If a screen feels busy, remove things before adding anything.
2. **One primary action per screen.** It is a black pill. Everything else is quieter.
3. **Soft, round, light.** Pills for controls, large radii for cards, faint borders, soft shadows. No hard edges, no heavy outlines.
4. **Calm confidence.** This is a professional register people use to prove they are licensed. The look is friendly, the tone is plain and serious.
5. **Status is never colour alone.** Every status shows a label and an icon as well as a colour.
6. **One thumb.** Primary actions sit in the bottom half of a phone screen. Touch targets are at least 44 by 44px.
7. **Motion explains, never delays.** Animation makes things feel smooth. It never blocks a task or repeats forever (section 11).
8. **Privacy by default.** Each role sees only what that role may see (section 9).
9. **Works on weak networks.** Light pages, skeletons, no lost half-filled forms.

## 4. Design tokens

Put these in `src/styles/tokens.css` and import once in `main.tsx`. Components use the variables, never raw hex values. If the project uses Tailwind, mirror the same names in `theme.extend`.

```css
:root {
  /* Surfaces */
  --bg:         #FFFFFF;   /* page */
  --bg-soft:    #F6F8F7;   /* app sections, table headers, skeletons */
  --surface:    #FFFFFF;   /* cards, inputs, sheets */
  --glass:      rgba(255, 255, 255, .75); /* frosted nav and floating bars */

  /* Ink */
  --ink:        #0F0F10;
  --ink-62:     rgba(15, 15, 16, .62);  /* secondary text, about #6A6A6B on white, 5.4:1 */
  --ink-40:     rgba(15, 15, 16, .40);  /* decorative only: index numbers, dividers. NEVER for readable text (2.7:1) */
  --line:       rgba(0, 0, 0, .06);     /* default border */
  --line-strong: rgba(0, 0, 0, .14);    /* inputs, secondary buttons */

  /* Green: the accent */
  --green:      #1F9A3A;   /* display accents, large text (28px+), icons, big numbers. 3.7:1, so NOT for small text */
  --green-text: #177A2E;   /* green used for small text, links, mono labels. 5.4:1 on white */
  --green-dot:  #2FC455;   /* status dot, success fills */
  --green-deep: #0E7A2C;
  --green-glow: rgba(80, 210, 110, .10); /* faint page glow */

  /* Accents used sparingly */
  --yellow:     #FFC93C;   /* arrow chip on the black CTA only */
  --coral-1:    #FF8A5C;   --coral-2: #FF5A3C;  /* logo tile gradient */

  /* Status pairs (background / text); see section 5 */
  --ok-bg: #DCFCE7;      --ok-fg: #166534;
  --warn-bg: #FEF3C7;    --warn-fg: #92400E;
  --expire-bg: #FFEDD5;  --expire-fg: #9A3412;
  --bad-bg: #FEE2E2;     --bad-fg: #991B1B;
  --neutral-bg: #F1F5F9; --neutral-fg: #475569;
  --info-bg: #DBEAFE;    --info-fg: #1E40AF;
  --danger: #B91C1C;

  /* Fonts */
  --font-ui:    "Inter Tight", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --font-serif: "Instrument Serif", Georgia, serif;           /* italic only, one accent word per page */
  --font-round: "Fredoka", "Trebuchet MS", system-ui, sans-serif; /* logo letter and initial tiles only */
  --font-mono:  "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace; /* labels, IDs, licence numbers */

  /* Type scale */
  --text-label: 0.6875rem;  /* 11, mono, uppercase, letter-spacing .08em */
  --text-sm:    0.875rem;   /* 14 */
  --text-base:  1rem;       /* 16, minimum for inputs */
  --text-lg:    1.125rem;   /* 18 */
  --text-xl:    1.5rem;     /* 24 */
  --display:    clamp(2.25rem, 4.6vw, 4.75rem);  /* 36 to 76, hero-style headlines only */
  --title:      clamp(1.75rem, 3.4vw, 2.75rem);  /* 28 to 44, normal page titles */

  /* Space: 4px base */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px;
  --space-5: 20px; --space-6: 24px; --space-8: 32px; --space-10: 40px;
  --space-12: 48px; --space-16: 64px; --space-24: 96px;

  /* Shape and depth */
  --radius-input: 14px;
  --radius-card: 24px;
  --radius-sheet: 28px;
  --radius-pill: 999px;
  --shadow-soft: 0 2px 14px rgba(0, 0, 0, .08);     /* pills, chips */
  --shadow-nav:  0 8px 30px rgba(0, 0, 0, .06);     /* floating nav */
  --shadow-card: 0 1px 2px rgba(15, 23, 42, .05), 0 8px 24px rgba(15, 23, 42, .05);
  --shadow-sheet: 0 24px 60px rgba(0, 0, 0, .14);

  /* Motion */
  --ease: cubic-bezier(.16, 1, .3, 1);
  --ease-spring: cubic-bezier(.34, 1.56, .64, 1);
  --dur-fast: 150ms;
  --dur-base: 300ms;
  --dur-slow: 600ms;
}
```

Load fonts from Google Fonts with `display=swap` and only the weights used: Inter Tight 400, 500, 600, 700; Instrument Serif italic 400; Fredoka 600, 700; JetBrains Mono 400, 500. Always keep the fallback stacks above so the page works if fonts fail to load.

### Colour contrast (computed, WCAG)
- `--ink` on white 17.9:1. `--ink-62` on white 5.4:1. `--green-text` on white 5.4:1. White on `--ink` is 17.9:1.
- `--green` (#1F9A3A) on white is **3.7:1**, which fails AA for small text. Use it only for large display text, icons, dots and big numbers. Use `--green-text` for small green text.
- `--ink-40` is 2.7:1. Decorative use only.
- Every status foreground on its background is 6.3:1 or higher. `--ink` on `--yellow` is 12.5:1.

### Typography rules
- Headlines: Inter Tight 600, letter-spacing about -0.05em on `--display` and -0.04em on `--title`, line-height 0.92 on `--display` and 1.05 on `--title`, `text-wrap: balance`, max about 16 characters wide on hero-style headlines.
- **One accent word per page.** Set a single word or short phrase of the headline in Instrument Serif italic, `--green`, about 1.08em. Example: "Check a nurse's *licence status.*" Do not use the serif anywhere else.
- Intro line above a headline: Inter Tight 500, `clamp(18px, 1.6vw, 24px)`, `--ink-62`, on its own line. Example: "Welcome back, Test Nurse."
- Body 16px Inter Tight 400, line-height 1.5, `--ink-62` for secondary copy, `--ink` for key text.
- Mono labels: JetBrains Mono 500, 11px, uppercase, letter-spacing .08em. Use for eyebrows, stage and status captions, table column heads, the "Open to..." style indicators. Colour `--green-text` for live or positive labels, `--ink-62` otherwise.
- NANNM IDs and licence numbers are always mono so 0/O and 1/I are not confused.
- Numbers in tables, counts and dates use `font-variant-numeric: tabular-nums`.
- Sentence case everywhere. Never set inputs below 16px.

### Layout and breakpoints
- Base 360px. Side padding 16px on phones, 24px on tablets, 32px and up on desktop.
- Breakpoints: `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px.
- Content width: 1240px for nav and dashboards, 1120px for lists, 480px for forms and the verify box, centred.
- Whitespace is a feature. Use `--space-12` to `--space-24` between page sections on desktop, `--space-8` to `--space-12` on phones.
- Page background is white with an optional faint green glow at the bottom centre: `radial-gradient(ellipse 60% 45% at 50% 100%, var(--green-glow), transparent 70%)`. Use it on the public verify page and nurse home only.
- Respect phone safe areas on anything fixed to an edge (`env(safe-area-inset-*)`).

## 5. Status system

Licence and application states appear in many places. Use one `StatusBadge` component and one mapping file (`src/lib/status.ts`) so labels, colours and icons never drift.

| State | Label | Colours | Icon | Meaning |
|---|---|---|---|---|
| verified | Verified | ok | check-circle | Licence is valid |
| expiring | Expiring soon | expire | clock | Expiry is near (threshold set by the back end, never hard-coded) |
| expired | Expired | bad | alert-circle | Expiry date has passed |
| suspended | Suspended | warn | pause-circle | Set by supervisor or super admin |
| revoked | Revoked | bad | x-circle | Set by supervisor or super admin |
| pending | Pending review | info | hourglass | Waiting for a reviewer |
| rejected | Rejected | bad | x-circle | Reviewer rejected; nurse can fix and resubmit |

Rules:
- A badge is a pill (`--radius-pill`): icon, label, 14px weight 500, padding 4px 12px.
- For a live "good" signal (for example "Verified" on the result card), add the portfolio's status dot: 8px `--green-dot` circle with a `0 0 0 4px rgba(47,196,85,.18)` halo, placed before the label. The dot is decoration; the label still carries the meaning.
- The public verify page shows only **Verified**, **Suspended** or **Expired**. Never show pending, rejected or revoked to the public. If the ID is not found, say "No nurse found with this ID."
- Licence expiry shows a colour status in lists and the nurse portal. Automatic reminder emails are not built yet, so never imply that reminders are sent.

## 6. Components

Build these once in `src/components/ui/` and reuse them. Do not restyle them per screen.

**Floating pill nav** (main navigation)
- Fixed near the top, centred, `width: calc(100% - 32px)`, max 1240px, height 58px, `--radius-pill`, background `--glass` with `backdrop-filter: blur(18px)`, 1px `--line` border, `--shadow-nav`. Padding 0 8px 0 18px.
- Three zones: left logo, centre links, right actions. Use `grid-template-columns: 1fr auto 1fr`.
- Logo: 28px rounded-square tile (8px radius, coral gradient `--coral-1` to `--coral-2`, white letter in `--font-round`), then the wordmark. Until the NANNM logo is supplied the wordmark is "PNR" followed by a green full stop.
- Links: Inter Tight 500, 14px. Each has a tiny mono index number (8px, `--ink-40`) raised at its top left; the index turns `--green-text` on hover and on the current link. Index numbers are decorative, so mark them `aria-hidden`. The current link also carries `aria-current="page"`.
- Hover: the text rolls up (two stacked copies, `translateY(-100%)`, 0.55s `--ease`) and a soft grey pill (`rgba(0,0,0,.06)`) scales in behind it. Hover effects apply only where `(hover: hover)`.
- Right side: a status line (green dot plus mono uppercase label, for example "TEST DATA ONLY" during the pilot) and one black CTA pill: 42px tall, `--ink` fill, white text, with a 32px `--yellow` circular chip holding an arrow that rotates -45 degrees on hover. Use this CTA style for the single most important nav action only (for example "Verify a nurse" or "Sign in").
- Entrance: slides down 26px and fades in over 0.9s with `--ease`, once on first load.
- Below 1080px the links hide. Below 640px the status and CTA hide too, and a black round 42px burger shows. The burger lines morph into an X. It opens a white panel (`--radius-sheet`, `--shadow-sheet`) under the nav with large links (32px, weight 600, tight spacing), each with its mono index. Escape closes it. Set `aria-expanded` and `aria-controls`.
- Logged-in nurse and staff on phones also get a **floating bottom tab bar** for daily tasks: same glass pill treatment, 3 to 4 items with icon and label, 56px tall, 16px from the bottom plus the safe-area inset. The current item is `--ink` on a soft grey pill. Do not use both the burger menu and the tab bar for the same links; the burger holds only secondary items (Help, Sign out).

**Buttons** (all pills)
- Primary: `--ink` fill, white text, 1px `--ink` border, 52px tall, padding 0 26px, weight 500, 15px. May start with an 7px `--green-dot` circle when the action is positive (Accept, Verify, Submit).
- Secondary: white fill, `--ink` text, 1px `--line-strong` border.
- Ghost: text only, `--ink` with a grey pill on hover.
- Danger: `--danger` fill, white text. Used only for suspend, revoke, delete, remove.
- Compact variant 44px for dense desktop tables.
- Labels use the **rolling text hover** (stacked copies) on pointer devices. Do not use it on disabled or loading buttons.
- **Magnetic pull** (optional, desktop pointer only): the primary button drifts toward the cursor by 22% horizontally and 30% vertically, then springs back with `--ease-spring` on leave. Use on at most one or two buttons per page (for example the verify button and a hero CTA). Never on buttons inside tables, dialogs or forms with several fields.
- One primary per screen section. Full width on phones inside forms and sheets (or two equal buttons side by side).
- Loading: spinner replaces the label, width stays the same, button is disabled.
- Focus: 2px `--green` outline, 3px offset, never removed.

**Page headings and section guidance**
- Use the shared `.pnr-page-heading` layout for portal pages with a title, short explanation, and optional primary action. Keep the title and supporting copy together; let the action wrap below on narrow screens.
- Use sentence-case titles and plain, task-focused descriptions. Keep the action clear and avoid repeating it in nearby sections.
- Dashboard stats link to the relevant work queue and include a short caption explaining what the number represents. Empty states say what will appear and give the next useful action when one exists.
- Keep the portal content column aligned to a 1280px maximum width; constrain dense lists separately when their content benefits from a narrower reading measure.

**Eyebrow pill**
- White pill with `--shadow-soft`, padding 6px 14px 6px 6px, containing a 24px rounded-square avatar tile and a mono uppercase label (for example "NURSE PORTAL" or "PUBLIC VERIFICATION"). Sits above page headlines on the verify page and nurse home. Not used on dense admin pages.

**Initial tile (avatar)**
- Rounded-square tile (radius about 28% of size), Fredoka 700 white initial, top-to-bottom gradient, with a faint glossy highlight (white ellipse at about 50% opacity across the top) and a soft drop shadow. Use for people without a photo and in the eyebrow pill.
- Gradient choices (assign by a stable hash of the name): violet `#9B6BFF` to `#5C33E6`, sky `#4CC3FF` to `#138CE6`, teal `#35DCCB` to `#0EA898`, pink `#FF86CF` to `#E8449F`, green `#4BE07A` to `#17A84A`. Do not use coral, orange, red or yellow tiles, so they are never confused with warning or expired states.

**Inputs, selects, textareas**
- 52px tall on phones, 16px text, `--surface` fill, 1px `--line-strong` border, `--radius-input`. Search fields are full pills.
- Label above the field, always visible, 14px weight 500. Helper text below in `--ink-62`. Error text below in `--bad-fg` with an alert icon, border turns `--danger`.
- Focus: border `--ink` plus a 3px soft green ring (`rgba(31,154,58,.25)`).
- Never use placeholder text as the label. Date fields use the native date input on phones.

**File upload (licence photo, selfie, renewal)**
- A large rounded tap area (`--radius-card`, dashed `--line-strong` border) with an icon, a label ("Add licence photo"), and on phones two choices: "Take photo" and "Choose from gallery". Selfie uses the front camera (`capture="user"`).
- After selection show a preview with a "Replace" button. Show file type and size limit as helper text; take the real limit from the back end.
- Resize or compress large phone photos in the browser before upload where possible.
- Show progress. On failure show a retry button, never a blank state.

**Card**: `--surface`, 1px `--line` border, `--radius-card`, `--shadow-card`, padding 20px on phones and 28px on desktop. Cards are for grouping content, not decoration. Do not nest cards inside cards.

**Digital credential card**: Keep the 800:505 horizontal format at every viewport. Use a cool blue security pattern, portrait and nurse details on the left, live QR and issue status on the right, and the registry number along the bottom. Scale the full composition down on small screens instead of rearranging its fields. Mark preview data with a visible "SAMPLE / NOT VALID ID" watermark; only display a scannable QR when a real verification URL is available.
- Nurses manage name, cadre, passport photo, contact details, and password in the combined Profile & settings page. Require a given name, but keep father's and family/grandfather's names optional; advise nurses to follow the name and order on their NMCN licence. The ID card screen stays focused on viewing, printing, and downloading the card, with an edit link back to Profile. Save changes directly and validate uploaded images as JPG or PNG up to 10 MB. Do not expose NIN or the NMCN licence number through profile editing.

**Stat tile** (dashboards)
- Taken from the portfolio's live bar: a mono uppercase `--green-text` label ("PENDING APPLICATIONS") above a large number in Inter Tight 600, 32 to 40px, tabular numbers, with a small muted unit or caption. A tile is a link to the filtered list. No charts unless the owner asks for them.

**Data list (nurses, applications, requests)**
- Below `md`: a stack of cards. Each shows initial tile or photo, name, NANNM ID (mono), hospital, status badge, and one clear action. Tapping opens the detail.
- At `md` and above: a table inside a card, sticky header with mono uppercase column heads on `--bg-soft`, row hover `--bg-soft`, sortable columns where useful.
- Always provide search and a status filter. Filters collapse into a "Filters" sheet on phones.
- Paginate or load more. Never render hundreds of rows at once.

**Review panel (admin and supervisor)**
- Two columns on desktop, stacked on phones. Left: applicant details, licence image (tap to zoom full screen), selfie, expiry date. Right (bottom sheet on phones): the decision.
- Actions: Accept (primary with green dot), Reject (secondary, reason required), and after acceptance: Suspend and Revoke. Super admin also sees Delete.
- The reject reason is shown to the nurse so she can fix the application.

**Confirmation dialog**
- Required for suspend, revoke, delete and removing a staff account. A bottom sheet on phones (`--radius-sheet` top corners), a centred dialog on desktop.
- Title states the action and person ("Suspend this nurse?"). Body says what changes and what the nurse will see. The destructive button repeats the verb. Cancel is a secondary button.
- Permanent delete requires typing the nurse's NANNM ID to confirm.

**Toast**: a pill-shaped bar, `--ink` fill and white text, bottom centre above the tab bar on phones, top right on desktop. Auto-dismiss after 5 seconds, except errors, which stay until dismissed. Use `aria-live="polite"`.

**Empty state**: an icon in a soft circle, one sentence on what will appear, and one action if there is one. Never an empty box.

**Skeleton**: soft grey blocks (`--bg-soft`) with a slow shimmer for lists and cards. Do not show spinners over blank pages.

## 7. Screens

Routes are suggestions. Match the existing router. Do not rename back-end endpoints to fit this file.

### 7.1 Public verify page (`/verify`)
- Page: white, with the faint green glow at the bottom centre. The floating pill nav on top (links hidden, only logo and one CTA such as "Staff sign in").
- Centred, max 480px. Eyebrow pill "PUBLIC VERIFICATION". Then a hero-style headline using `--display`, for example "Check a nurse's *licence status.*" (the italic part is the single serif accent). Then a short line in `--ink-62`: "Enter the NANNM ID shown on the nurse's ID card."
- One field, "NANNM ID", mono, with a primary "Verify" pill beside it on desktop and below it on phones. Enter submits.
- Result card appears below with a fade-up: large status badge (with the green dot for Verified), nurse name, and the status line. **Do not show her photo, licence image or licence number here.**
- Not found: neutral card, "No nurse found with this ID."
- Opening the page from an ID card's QR code pre-fills the ID and verifies on load.
- Keep it light and fast. Strangers use it on unknown devices.

### 7.2 Nurse registration (`/register`)
- Multi-step form with a slim progress bar and a mono caption ("STEP 2 OF 4"). One group of fields per step.
- Steps: 1 Account (email, password); 2 Personal details; 3 Licence (licence number, expiry date, licence photo); 4 Selfie and review, then Submit.
- Save progress locally between steps. Validate each step before moving on, with errors next to fields.
- Steps change with a gentle slide and fade (300ms, `--ease`).
- After submit: "Application received. A reviewer will check your details." with a Pending review badge. Do not promise a review time.
- Use only fields the back end already collects.

### 7.3 Nurse portal (`/me`)
Floating bottom tab bar on phones: Home, ID card, Profile.
- **Home**: intro line ("Welcome back, Test Nurse"), headline in `--title` showing the current state in plain words ("Your licence is *verified.*" or "Your application is *under review.*"), status badge, expiry date with colour status, and the next action as a primary button ("Upload renewal", "Fix your application").
- **ID card** (after acceptance): see below. A "Show to verify" button enlarges the QR full width on a white background.
- **Rejected application**: the reviewer's reason in an alert card and a primary "Fix and resubmit" that reopens the form with the existing data.
- **Renewal**: upload new licence photo and new expiry date. Status returns to Pending review.
- **Profile**: edit contact details only. Name, licence number and NANNM ID are not editable by the nurse.

**ID card.** Credit-card ratio (about 1.586:1), full width on phones. White surface, 1px `--line` border, `--radius-card`, `--shadow-card`. A 6px green band across the top (`--green`). Photo or initial tile on the left, name in Inter Tight 600, NANNM ID in mono, status badge, QR code on a white square with 8px padding on the right. This is the one place with more presence; keep the rest of the card plain. Test data only until the pilot ends. No download or share button unless the back end supports it.

### 7.4 Staff review dashboard (supervisor and super admin)
- Eyebrow is not used here. Use a `--title` headline and a row of stat tiles: Pending applications, Pending HR requests, Expiring soon. Each tile links to a filtered list.
- **Applications** list with search and status filter, opening the review panel.
- **HR access requests** list, same pattern. Approve, or reject with a reason.
- **Nurses** list: accepted nurses, filter by status, open one to Suspend or Revoke (supervisor and super admin).
- **Super admin only**, hidden entirely from supervisors, not just disabled: Delete nurse permanently, Export CSV, Audit log, Staff accounts (create and remove).
- Audit log: read-only table with time, actor, action, target; filter by actor and action.

### 7.5 Hospital HR
- **Login** and **Request access** pages in the same calm style as the verify page. Request access collects the hospital and contact details the back end already defines, then confirms "Request sent." Until approved, HR sees only a "Waiting for approval" screen.
- **Dashboard** once approved: stat tiles for nurses at this hospital and pending employment claims.
- **Nurses at my hospital**: list and full detail view (licence details and photos, since approved HR may see them for their own hospital only).
- **Employment claims**: nurses who say they work at this hospital. HR accepts or rejects each, with a confirmation.
- HR must never see nurses from other hospitals.

## 8. Content and tone

- Plain English, short sentences. Friendly, never cute. One warm intro line is fine ("Welcome back, Test Nurse"); status and verification wording stays factual.
- Say "licence" (not "license"), "ID card", and "reviewer" in nurse-facing text.
- Buttons are verbs: "Verify", "Submit application", "Accept", "Reject", "Suspend".
- Errors say what happened and how to fix it: "The licence photo is too large. Choose a smaller photo or take a new one."
- No exclamation marks, no emoji, no jokes.
- Dates: `12 Mar 2027`. Time zone Africa/Lagos.
- Do not use marketing words such as "unlock" or "unleash".

## 9. Privacy and role rules for the UI

These are product rules, not styling. Enforce them in routes and components, and expect the back end to enforce them too.

| Data | Public | Nurse (self) | HR (own hospital, approved) | Supervisor | Super admin |
|---|---|---|---|---|---|
| Name and status | Yes | Yes | Yes | Yes | Yes |
| Photo | No | Yes | Yes | Yes | Yes |
| Licence image and number | No | Yes | Yes | Yes | Yes |
| Other nurses' details | n/a | No | Own hospital only | Yes | Yes |
| Delete, export CSV, audit log, staff accounts | No | No | No | No | Yes |

- Hide controls a role cannot use. Do not show disabled buttons for actions that role will never have.
- Route guards by role in React. A forbidden URL shows a plain "You do not have access to this page" screen, never a blank page.
- No personal data in URLs or query strings. The NANNM ID on the verify page may appear in the URL because the QR code depends on it; nothing else personal may.
- Test data only. Use obviously fake names such as "Test Nurse One".

## 10. Accessibility

- WCAG 2.2 AA is the target.
- Everything works with a keyboard, with a visible focus ring (2px `--green`, 3px offset).
- Touch targets at least 44 by 44px with 8px between neighbours.
- Hover-only effects (rolling text, magnetic pull, chip rotation) must have a working non-hover equivalent: the button or link still works and looks complete without them.
- Decorative items (mono index numbers, status dots, glow) are `aria-hidden`.
- Every image has alt text. Licence and selfie previews: "Licence photo preview" and "Selfie preview". QR code: "QR code for NANNM ID" plus the ID as text nearby.
- Form errors linked with `aria-describedby`; the first error receives focus on submit.
- Status changes announced with `aria-live`.
- Support 200% text zoom without horizontal scroll.
- `prefers-reduced-motion: reduce`: turn off the nav slide, entrance fades, rolling text, chip rotation, magnetic pull and step slides. Keep instant state changes and a plain opacity change at most.

## 11. Motion

Taken from the portfolio, then limited so it suits a tool people rely on.

**Allowed** (all use `--ease` unless noted):
- **Page entrance**: elements fade in and rise 14px in sequence, 80ms apart, over 0.8s. Total sequence under 600ms of delay. Content must be readable and usable immediately; entrance never gates interaction. Run it once per page load, not on every state change.
- **Nav slide-down**: once on first load.
- **Rolling text** on links and buttons, 0.55s, pointer devices only.
- **Arrow chip** rotates -45 degrees on hover of the nav CTA, 0.5s.
- **Magnetic buttons**: desktop pointer only, one or two per page, spring back with `--ease-spring`.
- **Sheets, dialogs, toasts, menu panel**: fade plus 8 to 10px rise or slide, 300ms.
- **Result cards** on the verify page and decision toasts: fade-up only.
- **Skeleton shimmer**: the only looping animation allowed.

**Not allowed:**
- Looping or ambient animation (no moving backgrounds, no canvas rides, no floating shapes).
- Animation on review decisions beyond the toast and list update, and any animation that delays a nurse from seeing her status or ID card.
- Parallax, scroll-jacking, or anything that moves while the user is trying to read or type.
- Animating layout properties such as width or height on lists. Animate `transform` and `opacity`.

The portfolio's rollercoaster is a hero illustration for a personal site. Do not recreate it here.

## 12. React + Vite implementation notes

- Suggested structure: `src/styles/tokens.css`, `src/components/ui/` (Button, RollText, Input, FileUpload, StatusBadge, Card, StatTile, DataList, Dialog, Toast, EmptyState, Skeleton, PillNav, BottomTabs, EyebrowPill, InitialTile), `src/features/{verify,nurse,review,hr,admin}/`, `src/lib/status.ts`, `src/lib/roles.ts`.
- Roles are exactly `nurse`, `hr`, `supervisor`, `super_admin`. Treat "public" as unauthenticated.
- `RollText` renders the label twice in a clipped box and translates on hover. Reuse it in Button and nav links.
- Respect reduced motion in one place: a `useReducedMotion` hook or a single CSS `@media (prefers-reduced-motion: reduce)` block that zeroes transitions on the classes above.
- Hover effects only inside `@media (hover: hover) and (pointer: fine)`.
- Icons: one set (for example Lucide) at 20px, 1.75 stroke. Do not mix sets.
- Forms: use the form and validation library already in the project; do not add a second one.
- Data fetching: every request has loading, error and empty states. Never leave a blank screen.
- Do not add dependencies without saying why. A CSS-only approach is preferred for the motion in section 11.
- Do not change back-end field names or endpoints from the front end. If the UI needs data that does not exist, list it as a request for the Django side.
- Check every screen at 360px, 768px and 1280px, with and without reduced motion, before calling it done.

## 13. Do and do not (for the coding tool)

Do:
- Reuse the components in section 6 and the tokens in section 4.
- Keep the page white, spacious and calm. One primary black pill per section.
- Use pills for buttons, badges and the nav; large radii for cards.
- Show label plus icon plus colour for every status.
- Design the 360px view first.

Do not:
- Use raw hex values in components.
- Use `--green` (#1F9A3A) for small text. Use `--green-text`.
- Use `--ink-40` for anything a user needs to read.
- Add stock photos, decorative illustrations, heavy gradients or glassmorphism beyond the nav and floating bars.
- Use the serif italic more than once per page.
- Show the nurse's photo, licence image or licence number on the public verify page.
- Show disabled super admin actions to supervisors.
- Imply that reminder emails, hosting or a regulator API connection exist. They are not built.
- Put real nurse data anywhere.

## 14. Open items to confirm

These were not available when this file was written. Ask the team before guessing.
- NANNM's official logo and brand colours. Until confirmed, the green and coral logo tile are placeholders and the logo is a text wordmark.
- The exact "Expiring soon" threshold and upload size limits. Read them from the back end.
- Whether Tailwind or another styling approach is already in the Vite project.
- Whether the owner wants the portfolio's yellow arrow chip and coral logo tile in a professional association product. They are included because the owner liked the portfolio look; they are easy to switch off by changing `--yellow` and the logo tile tokens.
- Who owns the design and code after the pilot (not agreed yet), which affects use of the NANNM name and logo.
