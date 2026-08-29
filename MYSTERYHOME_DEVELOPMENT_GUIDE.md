# Mystery Home — Development Guide (Framer)

> **Project:** Mystery Room website (marketing / experience pages — **not** booking flow)  
> **Figma:** [Mystery Room — Website](https://www.figma.com/design/olIX2viMjXp1sj8jqcgnIn/Mystery-Room?node-id=332-59659&m=dev)  
> **Canvas name:** `Website` (`332:59659`)  
> **Design base width:** **1920px**  
> **Target look & feel:** same visual proportion from **15-inch** screens (~1280–1440px wide) to **24-inch** screens (~1920–2560px wide)  
> **Build tool:** **Framer**  
> **Unit rule:** document every size in **px** (fluid scaling converts those px values automatically)

---

## 0. Quick reference (read this first)

| Category | Rule |
|----------|------|
| **Artboard** | Desktop designs are drawn at **1920px** wide |
| **Side gutters** | Content starts at **120px** from left / right on the 1920 frame |
| **Hero height** | **1000px** (Landing uses ~1003px) |
| **Logo** | **220 × 57px** (Landing: **216 × 56px**), left **120px**, top **30–60px** |
| **Primary CTA shape** | Pill — `border-radius: 50px` (or half of height) |
| **Shared body size** | **22px** across room pages |
| **Section H1** | **124px** (President / Magician); Mansion section titles **84px** |
| **Accent — President** | Yellow `#EBDE26` / Contact `#FCED0F` |
| **Accent — Magician** | Purple `#8A38F5` (glow) / `#9D00FF` (emphasis text) |
| **Accent — Mansion** | Gold `#B19036` |
| **Page background** | Black `#000000` (Landing / President / Magician); Mansion charcoal **`#494949`** |
| **Fluid rule** | Never hard-lock fonts/spaces at a single px. Always scale from the **1920px** values using the clamp formula in §2 |
| **Scope** | Landing + 3 room story pages only. No booking UI in this guide |

---

## 1. Project summary

Mystery Home is a dark, cinematic multi-room marketing site. Visitors land on a three-door hub, then enter one of three themed experience pages:

| Page | Figma frame | Node ID | Frame size (px) |
|------|-------------|---------|-----------------|
| **Landing Page** | Landing Page | `332:59660` | 1920 × 1003 |
| **President Room** | President Room | `1810:87604` (legacy `332:59682`) | 1920 × 6628 |
| **Magician Room** | Magician Room | `332:80280` | 1920 × 6353 |
| **The Mansion** | The Mansion | `616:140722` (legacy `332:99345`) | 1920 × 6852 |

Each room page follows the same **story arc**, restyled per theme:

1. Hero (full-bleed scene + title)
2. Narrative / briefing
3. Experience / “inside” section
4. Mission parameters (Duration / Difficulty / Team / Age)
5. Pricing / assemble team
6. Final CTA + footer credits

**Out of scope for this document:** booking calendars, payment, account, admin.

---

## 2. Fluid look & feel (15" → 24") — mandatory

### 2.1 Why this matters

Figma is drawn at **1920px**. On a 15" laptop (~1366–1440px) fixed 1920 sizes feel oversized; on a 24" monitor (~1920–2560px) they can feel small or sparse if you only use breakpoints.  

**Goal:** the site must *feel the same* — same proportions, same density — while fonts, gaps, paddings, and component sizes grow/shrink automatically.

### 2.2 Canonical viewport anchors (use these numbers)

| Screen class | Typical CSS width | Role |
|--------------|-------------------|------|
| Compact laptop (15") | **1280px** | **Minimum** of fluid range |
| Design desktop | **1920px** | **Exact Figma match** |
| Large monitor (24") | **2560px** | **Maximum** of fluid range (optional soft cap) |

Recommended practical cap for most marketing sites: scale freely **1280 → 1920**, then hold or scale gently to **2560**.

### 2.3 The px → fluid formula (use everywhere)

For any Figma value `D` (in px at 1920):

1. Pick the **minimum** as ~67% of design (matches 1280/1920):  
   `minPx = round(D × 1280 / 1920)` = `round(D × 0.6667)`
2. Keep the **maximum** as the Figma value (or slightly larger on 24"):  
   `maxPx = D` (or `round(D × 2560 / 1920)` if you want growth past 1920)
3. Express as CSS / Framer custom CSS:

```css
/* Example: section title 124px @ 1920 */
font-size: clamp(83px, 6.458vw, 124px);
/* 124 / 1920 * 100 = 6.458vw */
```

**General form:**

```text
clamp( minPx , (D / 1920 * 100)vw , maxPx )
```

| Figma @1920 | min @1280 | vw middle | max @1920 |
|-------------|-----------|-----------|-----------|
| 22px body | 15px | 1.146vw | 22px |
| 28px UI | 19px | 1.458vw | 28px |
| 34px accent | 23px | 1.771vw | 34px |
| 44px door title | 29px | 2.292vw | 44px |
| 74px landing H1 | 49px | 3.854vw | 74px |
| 84px mansion H2 | 56px | 4.375vw | 84px |
| 94px hero word | 63px | 4.896vw | 94px |
| 124px section H1 | 83px | 6.458vw | 124px |
| 120px side gutter | 80px | 6.25vw | 120px |
| 500px display “Imposter” | 333px | 26.042vw | 500px |

### 2.4 Framer implementation (how developers apply this)

**Preferred approach in Framer:**

1. Build the Desktop variant at **1920px** using the **exact px values** in this guide.
2. Add a **Custom Code / CSS** override (or Framer Variables) that remaps critical tokens with `clamp(...)`.
3. Or use Framer **relative scale**: set Desktop = 1, Tablet Desktop (~1280) ≈ **0.67**, Large ≈ **1.0–1.33**, and bind font/spacing styles to a Scale variable.

**Do not:**

- Use only stepped breakpoints (e.g. 16 / 20 / 24) that jump abruptly
- Use browser `zoom` hacks
- Lock section padding to a single fixed px across all desktop widths

**Do:**

- Scale **fonts, gaps, paddings, button heights, card sizes, and icon sizes** together
- Keep **layout structure** the same from 1280–2560 (column counts stay; sizes fluid)
- Stack to 1 column only below tablet (~1023px) — separate from the 15–24" desktop parity goal

### 2.5 Framer Scale cheat sheet

If using a single Scale factor `S = viewportWidth / 1920`:

| Element | Framer size |
|---------|-------------|
| Any text | `FigmaPx × S` |
| Gap / padding | `FigmaPx × S` |
| Button height | `FigmaPx × S` |
| Corner radius pills | keep **50px** or `height/2` (radius can stay fixed once height scales) |

Clamp `S` between **0.67** and **1.33** so 15" and 24" stay proportional.

---

## 3. Brand guidelines

### 3.1 Brand personality

| Trait | Expression in UI |
|-------|------------------|
| Cinematic | Full-bleed heroes, large type, generous vertical space |
| Immersive | Dark grounds, thematic props, glow / gold frames |
| Investigative | Typewriter / gothic / high-contrast serif per room |
| Premium | Pill CTAs, crisp 1–5px borders, high-res 3D props |

### 3.2 Global colors (shared)

| Token | Hex | Usage |
|-------|-----|-------|
| `--black` | `#000000` | Landing / President / Magician page fill |
| `--white` | `#FFFFFF` | Primary text, outline buttons |
| `--contact-yellow` | `#FCED0F` | Landing “Contact Us” fill |
| `--footer-muted` | `#FFFFFF` @ ~70–100% | Footer legal lines |

### 3.3 Room accent colors (never mix across rooms)

| Room | Accent | Hex | Secondary |
|------|--------|-----|-----------|
| **President Room** | Investigation yellow | **`#EBDE26`** | Borders, pricing footers, CTA fills |
| **Magician Room** | Magic purple | **`#8A38F5`** | Button glow, fills |
| Magician emphasis text | Bright violet | **`#9D00FF`** | Highlighted phrases / drop emphasis |
| **The Mansion** | Antique gold | **`#B19036`** | Pill outlines, icons |
| Mansion page ground | Charcoal | **`#494949`** | Full page background (not pure black) |
| President display wash | Mid grey | **`#686868`** | Oversized “Imposter” wash text |

### 3.4 Logo

| Property | Value (px @1920) |
|----------|------------------|
| Width | **220** (Landing **216**) |
| Height | **57** (Landing **56**) |
| Position | Left **120**, Top **30** (Landing top **60**) |
| Link | Always → Landing |

---

## 4. Typography

### 4.1 Font families (install all in Framer)

| Font | Role | Used on |
|------|------|---------|
| **Didot** | Landing main headline | Landing only |
| **DM Sans** | UI / Magician body / Contact | Landing Contact, Magician narrative |
| **Fira Sans Extra Condensed** | President display & section titles | President Room — **titles** use **Bold** (`FiraSansExtraCondensed-Bold.ttf` in `public/fonts/`; Regular/SemiBold TTFs for hero “The” / “Imposter”) |
| **JMH Typewriter** | President body, labels, CTAs, footer | President Room — **descriptions** (`JMH Typewriter.otf` in `public/fonts/`; Figma Regular; Bold/SemiBold map to same OTF if needed) |
| **Maquire** (`Maquire.otf`) | Magician Room **title** text & display accents | Magician Room hero/section titles (+ Landing door title) |
| **Palmore** | Mansion display & titles | The Mansion (+ Landing door title) — local `public/fonts/Palmore.otf` (`font-palmore`) |
| **Qlassy** | Mansion body & CTA labels | The Mansion — local `public/fonts/Qlassy-Regular.otf` (`font-qlassy`) |
| **Fira Sans Extra Condensed** | Landing “President Room” door title | Landing |

> **Framer note:** Didot / Maquire / Palmore / Qlassy / JMH Typewriter / Maquire are specialty faces. Upload the licensed font files into Framer → Fonts. Do not substitute casually — each room’s identity depends on its face.

### 4.2 Type scale — Landing (`332:59660`)

| Element | Font | Weight | Size (px) | Color |
|---------|------|--------|-----------|-------|
| Main headline | Didot | Regular | **74** | `#FFFFFF` |
| Door title — Magician | Maquire | Regular | **44** | `#FFFFFF` |
| Door title — President | Fira Sans Extra Condensed | Regular | **38** | `#FFFFFF` |
| Door title — Mansion | Palmore | Regular | **44** | `#FFFFFF` |
| Enter Room — Magician | Maquire | Regular | **22** | `#FFFFFF` |
| Enter Room — President | JMH Typewriter | Regular | **18** | `#FFFFFF` |
| Enter Room — Mansion | Palmore | Regular | **28** | `#FFFFFF` |
| Contact Us | DM Sans | Regular | **22** | `#000000` |

### 4.3 Type scale — President Room

> **Title font:** President Room **titles** use **Fira Sans Extra Condensed Bold** from `public/fonts/FiraSansExtraCondensed-Bold.ttf` (CSS: `font-fira-extra-condensed` / `font-bold`). Hero “The” / “Protocol” = Regular; “Imposter” = SemiBold. Prefer local TTF over Google Fonts for Bold.  
> **Description font:** Body, labels, CTAs, footer use **JMH Typewriter** from `public/fonts/JMH Typewriter.otf` (CSS: `font-jmh-typewriter`). Figma frame `1810:87604` uses Regular for description text.

| Element | Font | Weight | Size (px) | Color |
|---------|------|--------|-----------|-------|
| Hero “The” | Fira Sans Extra Condensed | Regular | **94** | `#FFFFFF` |
| Display “Imposter” | Fira Sans Extra Condensed | SemiBold | **500** | `#FFFFFF` (wash discs `#686868` @ 20%) |
| Hero “Protocol” | Fira Sans Extra Condensed | Regular | **94** | `#FFFFFF` |
| Hero subtitle | JMH Typewriter | Regular | **22** | `#FFFFFF` |
| Section H1 | Fira Sans Extra Condensed | Bold | **124** | `#FFFFFF` |
| Body / story | JMH Typewriter | Regular | **22** | `#FFFFFF` |
| Param value | JMH Typewriter | Regular | **38** | `#FFFFFF` |
| Param label | JMH Typewriter | Regular | **28** | `#FFFFFF` |
| Price | Fira Sans Extra Condensed | Bold | **64** | `#FFFFFF` |
| Price footer | JMH Typewriter | Regular | **22** | `#000000` |
| CTA label | JMH Typewriter | Regular | **22** | `#000000` |
| Final CTA title | Fira Sans Extra Condensed | Bold | **84** | `#FFFFFF` |
| Footer | JMH Typewriter | Regular | **22** | `#FFFFFF` |

### 4.4 Type scale — Magician Room

> **Title font:** Magician Room **title** text uses **Maquire** from `public/fonts/Maquire.otf` (CSS: `font-maquire` / `--font-maquire`). Apply to the hero “The Final Act”, section H1s, and other Magician display titles — not to DM Sans body copy.

| Element | Font | Weight | Size (px) | Color |
|---------|------|--------|-----------|-------|
| Hero title “The Final Act” | **Maquire** (`Maquire.otf`) | Regular | **120** | `#FFFFFF` / `#8A38F5` (“Final”) |
| Section H1 (“The Briefing”, etc.) | **Maquire** (`Maquire.otf`) | Regular | **124** | `#FFFFFF` |
| Body narrative | DM Sans | Regular | **22** | `#FFFFFF` |
| Emphasis lines | Maquire | Regular | **34** | `#9D00FF` |
| Tagline | Maquire | Regular | **34** | `#8A38F5` |
| CTA “Step Into the Act” | Maquire | Regular | **34** | `#FFFFFF` |
| Hero subtitle | DM Sans | Regular | **22** | `#FFFFFF` |

### 4.5 Type scale — The Mansion

> **Title font:** The Mansion **titles** use **Palmore** from `public/fonts/Palmore.otf` (CSS: `font-palmore`).  
> **Body font:** Descriptions, feature captions, outline CTA labels, and footer use **Qlassy** from `public/fonts/Qlassy-Regular.otf` (CSS: `font-qlassy`).  
> **Frame:** Vite page targets Figma `616:140722` (charcoal `#494949`, gold `#B19036`).

| Element | Font | Weight | Size (px) | Color |
|---------|------|--------|-----------|-------|
| Hero “The Mansion” | Palmore | Regular | **480** | `#FFFFFF` |
| Tagline / section title | Palmore | Regular | **84** | `#FFFFFF` |
| Body | Qlassy | Regular | **22** | `#FFFFFF` |
| Feature captions | Qlassy | Regular | **28** | `#FFFFFF` |
| Header CTA “Open the Case” | Palmore | Regular | **28** | `#FFFFFF` on gold fill |
| Outline CTA “Open the Case” | Qlassy | Regular | **28** | `#FFFFFF` + candle icon |
| Closing “The case awaits” | Palmore | Regular | **~84** | `#FFFFFF` |

### 4.6 Line height & tracking

| Context | Line height | Tracking |
|---------|-------------|----------|
| Display / H1 | **normal** (~100–110%) | Tight / default from Figma |
| Body 22px | **normal** with paragraph breaks (blank line ~22–28px) | Default |
| Landing headline | **normal**, hard line break after first sentence | Default |

---

## 5. Spacing & alignment

### 5.1 Global layout grid (@1920)

| Token | px |
|-------|----|
| Frame width | **1920** |
| Content left inset | **120** |
| Content right inset | **120** |
| Content max usable width | **1680** (1920 − 240) |
| Header logo top | **30** (Landing **60**) |
| Hero block height | **1000** |

**Alignment rules:**

- Section titles: **left-aligned** at x = **120** (unless noted centered)
- Landing headline: **horizontally centered**
- Pricing / final CTA blocks: often **centered**
- Footer: left legal + right credit on one row (~y bottom − 88)

### 5.2 Vertical rhythm (typical gaps @1920)

| Pattern | Approx px |
|---------|-----------|
| Hero → first section | **~230–280** |
| Section title → body / media | **40–80** |
| Body → feature strip | **60–120** |
| Feature strip → parameters | **120–200** |
| Parameters → pricing | **120–200** |
| Pricing → final CTA | **150–250** |
| Final CTA → footer text | **~80–120** |

Use the Figma Y positions when implementing each room; keep the **relative** spacing when applying fluid scale (multiply by `S`).

### 5.3 Component gaps

| Component | Gap (px @1920) |
|-----------|----------------|
| Mission parameter cards (4-up) | Card **313** wide; start x: **120 / 576 / 1032 / 1488** → gap **143** |
| Pricing cards (President) | Card **482** wide; left **177**, mid **~719**, right **~1261** |
| Landing door panels | Three panels **641 × 601**, abutting bottom edge |
| Feature icons (Mansion) | Icon **78 × 78**; columns start **120 / 609 / 1075 / 1524** |

---

## 6. Components (shared patterns)

### 6.1 Pill button — outline (Landing “Enter Room”)

| Property | px / value |
|----------|------------|
| Width | **178** |
| Height | **59** |
| Radius | **50** |
| Border | **1px solid #FFFFFF** |
| Fill | transparent |
| Label | see §4.2 (theme font) |

### 6.2 Pill button — solid yellow (Landing “Contact Us”)

| Property | px / value |
|----------|------------|
| Width | **232** |
| Height | **59** |
| Radius | **50** |
| Fill | **`#FCED0F`** |
| Label | DM Sans **22px**, `#000000` |

### 6.3 Pill button — President CTA (“You’ve been assigned.”)

| Property | px / value |
|----------|------------|
| Width | **360** |
| Height | **66** |
| Radius | **50** |
| Fill + border | **`#EBDE26`** |
| Label | JMH Typewriter **22px**, black |
| Decoration | Quill icon ~**104 × 93**, rotated ~−29° |

### 6.4 Pill button — Magician CTA (“Step Into the Act”)

| Property | px / value |
|----------|------------|
| Width | **529** |
| Height | **84** |
| Radius | **50** |
| Fill | **`#8A38F5`** |
| Glow | blur **25px**, matching purple |
| Label | Maquire **34px**, white + wand icon |

### 6.5 Pill button — Mansion CTA (“Open the Case”)

| Property | px / value |
|----------|------------|
| Width | **404** |
| Height | **106** |
| Radius | **53** |
| Border | **1px solid `#B19036`** |
| Fill | transparent / dark |
| Label | Qlassy **28px**, white + candle/door icon ~**62 × 64** |

### 6.6 Mission parameter card (President)

| Property | px |
|----------|----|
| Size | **313 × 201** |
| Border | yellow `#EBDE26` |
| Value text | **38** |
| Label text | **28** |

### 6.7 Pricing card (President)

| Property | px |
|----------|----|
| Outer frame | **482 × 254**, border **5px** `#EBDE26` |
| Footer bar | **482 × 89**, fill `#EBDE26` |
| Price | **64px** Fira Extra Condensed Bold |
| Footer label | **22px** JMH Typewriter, black |
| Featured (3–4) | raised **80px** higher than side cards |

### 6.8 Header (all room pages)

| Item | Spec |
|------|------|
| Logo | left **120**, top **30**, **220×57** |
| Right CTA | theme accent pill (yellow / purple / gold) |
| Background | transparent over hero image |

---

## 7. Page maps

### 7.1 Landing Page — `332:59660`

**Purpose:** hub — choose a room.

| Layer | Notes |
|-------|-------|
| Background | `#000000` |
| Logo | 216×56 @ (120, 60) |
| Contact Us | yellow pill @ (1568, 57) |
| Headline | Didot 74px, centered, y≈160, two lines |
| Door panels | Magician / President / Mansion — 641×601 bottom row |
| Door titles | y≈834 |
| Enter Room | y≈914, outline pills |

**Links:** each Enter Room → matching room page. Contact Us → contact section or mailto/WhatsApp (confirm with client).

### 7.2 President Room — `1810:87604` (1920×6628)

| Section | Key content |
|---------|-------------|
| Hero | Office photo, “The Imposter Protocol”, subtitle, logo |
| Inside the Investigation | Split title + photo + typewriter story + quill |
| Feature strip | Magnifier + Clues / Details / Story icons |
| Mission Parameters | 4 yellow-outline cards |
| Assemble Your Team | 3 pricing frames (2k / 3.5k / 5.5k) |
| Final CTA | Ornate gold frame + yellow CTA |
| Footer | © 2026 + Theories consulting credit |

### 7.3 Magician Room — `332:80280` (1920×6353)

| Section | Key content |
|---------|-------------|
| Hero | Stage set, arched “The Final Act”, purple accents |
| The Briefing | Drop-cap story (DM Sans 22 + Maquire purple emphasis) |
| Curtain divider | Red stage curtains |
| Inside The Illusion | Narrative + wand CTA glow |
| Mission Parameters | Top-hat motif; purple values |
| Assemble Your Participants | Treasure-chest pricing (same Rs tiers) |
| Final CTA | Stage podium + fog + “Reserve Your Time” |
| Footer | © line + credit |

### 7.4 The Mansion — `616:140722` (1920×6852; legacy `332:99345`)

| Section | Key content |
|---------|-------------|
| Hero | Door-in-field + columns, Palmore **480px** title |
| Book prop | Centered open book + Qlassy/Palmore briefing copy |
| Tagline + CTA | Palmore 84 + gold outline pill (“Open the Case”) |
| Find out who | Centered Qlassy narrative + Palmore closer |
| Inside The Case | Qlassy body + 4 gold icon features |
| Mission Parameters | Stone/wood tablet 2×2 (gold labels) |
| Assemble Your Team | Parchment price cards + candles |
| Final CTA | Fog + “The case awaits” + Open the Case |
| Footer | Credits (Qlassy) |

### 7.5 Shared pricing (all rooms)

| Tier | Price | Party size |
|------|-------|------------|
| Small | **Rs 2,000** | 1–2 |
| Popular | **Rs 3,500** | 3–4 (Most Popular) |
| Large | **Rs 5,500** | 5–6 |

---

## 8. Responsive strategy (beyond 15–24" desktop)

| Viewport | Width | Behavior |
|----------|-------|----------|
| Mobile | ≤767px | Single column; stack doors; reduce hero type; keep theme fonts |
| Tablet | 768–1023px | 2-col where helpful; carousels optional for pricing |
| Desktop fluid | 1280–2560px | **Same layout as Figma**, sizes via §2 clamp / Scale |
| Design lock | 1920px | Pixel-match Figma for QA |

**Critical:** The “same look from 15" to 24"” requirement applies to **desktop fluid scaling**, not to forcing a 3-column desktop layout onto phones.

---

## 9. Framer project setup checklist

1. Create Framer project **Mystery Home**
2. Set primary breakpoint / desktop canvas to **1920**
3. Upload fonts: Didot, DM Sans, Fira Sans Extra Condensed, JMH Typewriter, Maquire, Palmore, Qlassy
4. Create **Color styles**: Black, White, Yellow `#EBDE26`, Contact `#FCED0F`, Purple `#8A38F5`, Violet `#9D00FF`, Gold `#B19036`, Charcoal `#494949`, Grey `#686868`
5. Create **Text styles** per §4 (name them `Landing/H1`, `President/H1`, `Magician/Body`, etc.)
6. Create **Shared components**: Logo, OutlinePill, SolidPill, MissionCard, PriceCard, Footer
7. Build pages: `/` Landing, `/president-room`, `/magician-room`, `/the-mansion`
8. Wire Enter Room + logo links
9. Apply fluid Scale / `clamp` tokens from §2
10. QA on **1440**, **1920**, and **2560** widths — screenshots must feel proportional, not “zoomed wrong”

---

## 10. Visual QA checklist

- [ ] Side gutters feel equal (scaled from 120px)
- [ ] Landing three doors align to bottom; titles sit above Enter Room pills
- [ ] Room accents never cross-pollinate (no purple on President, no yellow on Magician CTAs)
- [ ] Body text stays **legible** at 15" (min ~15px after clamp from 22)
- [ ] Display titles (“Imposter”, “The Mansion”) do not overflow or crush logo
- [ ] Pill radii stay fully rounded when height scales
- [ ] Footer left/right credits remain on one row ≥1280px
- [ ] Images/videos are high-DPI; no blurry props on 24"
- [ ] `prefers-reduced-motion`: disable heavy glow pulses if animated

---

## 11. Content & CMS notes

| Field | Example |
|-------|---------|
| Room name | President / Magician / Mansion |
| Hero title | The Imposter Protocol / The Final Act / The Mansion |
| Story body | Long-form narrative from Figma |
| Duration | 60 Minutes |
| Difficulty | Medium to Hard |
| Team size | 2–6 |
| Age | 14+ (Mansion may show 12+ on tablet prop — confirm with client) |
| Prices | 2000 / 3500 / 5500 INR |
| Footer | `Mystery Room — All rights reserved © 2026` |
| Credit | `Designed and Developed by Theories consulting` |

---

## 12. Developer workflow

1. Open Figma Dev Mode on the target frame
2. Copy **exact px** into Framer Desktop (1920)
3. Register that px into the **fluid token table** (§2.3)
4. Preview at 1440 and 2560 — adjust only if proportion breaks
5. Export assets @2x from Figma; keep transparent PNGs for props (quill, chests, frames, fog)
6. Do not invent new spacing — measure from Figma Y deltas

---

## 13. File naming (suggested Framer / asset folders)

```text
mystery-home/
  fonts/
    Maquire.otf                        # Magician Room title / display face
    FiraSansExtraCondensed-Bold.ttf    # President Room titles (Bold)
    FiraSansExtraCondensed-Regular.ttf
    FiraSansExtraCondensed-SemiBold.ttf
    JMH Typewriter.otf                 # President Room descriptions
    Palmore.otf                        # The Mansion titles
    Qlassy-Regular.otf                 # The Mansion body / CTAs
  images/
    landing/
    president/
    magician/
    mansion/
  pages/
    Landing
    PresidentRoom
    MagicianRoom
    TheMansion
```

---

## 14. Source of truth

| Source | Use for |
|--------|---------|
| This guide | Tokens, fluid rules, Framer conventions, room themes |
| Figma Website canvas `332:59659` | Exact copy, imagery, micro-spacing |
| Client feedback | Content edits, contact destination, age ratings |

When Figma and this guide disagree on a **new** change, update this guide in the same PR / handoff so Framer stays consistent.

---

## Changelog

| Date | Change |
|------|--------|
| 2026-07-29 | The Mansion Vite page: frame `616:140722`; titles = Palmore OTF; body/CTAs = Qlassy-Regular OTF; assets in `public/images/mansion/` |
| 2026-07-29 | President Room Vite page: frame `1810:87604`; titles = Fira Extra Condensed Bold (local TTF); descriptions = JMH Typewriter OTF |
| 2026-07-17 | Initial Mystery Home development guide from Figma Website canvas — Framer-focused, px documented, fluid 15"–24" scaling rules |

---

*Prepared for Framer developers. All listed sizes are Figma px at 1920 unless marked as clamp minima.*
