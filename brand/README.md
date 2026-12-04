# WNY State Referee Association

The brand book for the WNY State Referee Association (WNYSRA), the referee body for six districts from Buffalo to Binghamton. The approved Waterfall Shield crest anchors everything here. Read this page before you build a flyer, slide, web page, social post or piece of apparel.

## Names

Two names, two jobs.

| Context | Use |
|---|---|
| Jerseys, crests, social profiles, flyers, the website, "Become a Referee" pages | **WNY State Referee Association**, short form **WNYSRA** |
| Footers, 501(c)(3) acknowledgments, bylaws, bank accounts, U.S. Soccer and NYSWYSA agreements | **Western New York Soccer Referee Association, Inc.** |

Never put the 45-character corporate name on a crest or avatar. Public URL: wnyreferee.org.

## Voice

Plain, confident and specific. Sound like a senior referee talking to a new one, not a committee writing minutes. Every message ties back to one of three pillars:

1. **Paid leadership from age 13.** Refereeing is paid, flexible weekend work that teaches pressure management.
2. **A guided six-district pathway.** Clinic, Laws of the Game session, upgrades, with a named District Referee Administrator and mentor.
3. **Sideline protection.** WNYSRA stands behind every new official, backed by the NYSWYSA Referee Abuse Prevention Policy.

Do: name the next step ("Register for a 4-hour field clinic"), give real numbers (age 13+, $35 background check), route people to their district inbox.
Don't: call it volunteering, use exclamation-mark hype, or bury the call to action under rules.

## Color

Four brand colors, each with one job. Tokens live in `tokens.json`; `tokens.css` is generated from it.

| Token | Hex | Job |
|---|---|---|
| `brand-navy` | #0F2442 | Authority and primary ink |
| `brand-blue` | #2364AA | Primary flow color and accents |
| `brand-gold` | #C4A052 | Crest trim and recognition |
| `brand-white` | #FFFFFF | Canvas and contrast |

Contrast rules (WCAG AA, 4.5:1 for body text):

- White on navy 15.5:1 and white on blue 6.0:1: both safe for any text.
- Gold is text only on navy (6.3:1). On white or blue it fails at 2.5:1, so it stays decorative there: stars, rules, trim.
- For gold-family text on light grounds use `gold-text` (#6B5014, 7.5:1). For blue text on white use `accent-text` (#154173, 10.3:1).
- Blue on navy is 2.6:1. Whenever Waterfall Blue sits on navy (the Digital Dark crest, dark slides) give it a white edge.

Neutrals come from a slate ramp: `ink-body` #1E293B, `ink-muted` #475569, `hairline` #CBD5E1, `surface-subtle` #E2E8F0.

## Type

| Role | Family | Where |
|---|---|---|
| Display | Barlow Condensed, 700 to 800, usually uppercase | Headlines, banners, the lockup wordmark feel |
| Text | Plus Jakarta Sans, 400 to 500 | Body copy, forms, captions |

Both are free Google Fonts and match the strategy page. The crest's "WNY" letters are artwork; set nothing else in imitation of them. Open item: the brand sheet names "New Nord Wide Heavy" as the logotype font, but its sample shows a condensed face and no font by that name has been sourced. Until the designer confirms the real file, treat the logotype as artwork and Barlow Condensed as the working display face.

## Logos

Six marks, each with one assigned job. Files live in `logos/`.

| Asset | Use | Background | Min width |
|---|---|---|---|
| Primary Shield | Marketing heroes, clinic slides, club co-branding | Pitch White or light neutral | 1.0 in / 72 px |
| Horizontal Lockup | Website navbar, email footers, press releases, LinkedIn banner | Pitch White | 2.2 in / 180 px |
| Vertical Lockup | Retractable banners, recruitment posters, program covers | Pitch White | 1.5 in / 120 px |
| Circular Seal | Patches, lapel pins, Referee of the Year certificates, stickers | Pitch White or Deep Navy | 1.25 in / 96 px |
| App & Social Avatar | Social profile images, Assignr and OMS portal icons | Self-contained navy | 32 px |
| Alternate Icon | Watermarks, favicons, merch neck labels | Pitch White | 0.6 in / 48 px |

Rules:

- Clear space on every side equals the height of the "W" in WNY.
- Below 72 px wide, switch from the Primary Shield to the Avatar or Alternate Icon; the arc text stops reading.
- Never recolor, stretch, outline, add shadows, or place the full-color shield on a photo without a white or navy panel behind it.
- Embroidery: leadership polos only, left chest. Screen print for high-volume clinic tees.

Current files are high-resolution JPEGs on white. Production work (embroidery, banners, transparent web use) needs vector SVG or AI masters; request them from the designer before print runs.

## Layout and shape

Square corners (`radius-none`) everywhere by default. That matches the crest's flat, athletic geometry. Circles appear only through the Circular Seal and profile avatars (`radius-full`). Spacing runs on a 4 px base: 4, 8, 12, 16, 24, 32, 48, 64.

## Photography

Real referees in real WNY parks, mid-match, in kit, managing play. Warm natural light. People of every age the recruitment funnel targets: teens, college students, parents. No stock handshakes, no posed whistle-blowing at the camera.

## Rollout order

1. Wave 1, days 1 to 30: website and OMS headers, social avatars, email signatures.
2. Wave 2, days 30 to 60: club flyer kit, QR posters, campus outreach.
3. Wave 3, days 60 to 90: clinic tees, mentor pairing, district fill tracking.

## Files in this folder

| Path | What |
|---|---|
| `tokens.json` | The source of truth for color, type, spacing and radius. Same format as the WNYSRA design system artifact, so it syncs both ways. |
| `tokens.css` | CSS custom properties and type classes generated from `tokens.json`. Regenerate it after any token change; never hand-edit it. |
| `logos/` | The six approved marks (JPEG masters until the vector files arrive). |
| `photography/`, `applications/`, `reference/` | Campaign hero, merch mockups and the designer's identity sheet. |

The dashboard in this repo does not load `tokens.css` yet. Its own `css/styles.css` predates this system.

## Open items

- The dashboard sets headings in Saira Semi Condensed; this system names Barlow Condensed. Pick one and update the other.
- `css/styles.css` already defines `--ink`, `--muted` and `--line` with slightly different values, plus status colors (green, amber, red) this system lacks. Importing `tokens.css` as-is would override `--ink`. Map the dashboard's variables onto these tokens before wiring it in.
- The dashboard uses 10px rounded tab corners; this system defaults to square corners.
- `assets/logos/Shield-shaped WNY crest on transparency.png` is a transparent crest that is better for web use than the JPEG in `logos/`.
- Vector (SVG or AI) masters for all six marks.
- The logotype font named on the identity sheet is unconfirmed.
