# Specialty fonts

| File | Family | Used on |
|------|--------|---------|
| `Maquire.otf` | **Maquire** | Magician Room **title** text (hero “The Final Act”, section H1s) + Landing Magician door |
| `Maquire-Regular.woff2` / `.woff` | Maquire | Additional `@font-face` sources (fallback to OTF) |
| `FiraSansExtraCondensed-Bold.ttf` | **Fira Sans Extra Condensed** | President Room **titles** (section H1s, prices, final CTA) — prefer this local Bold over Google Fonts |
| `FiraSansExtraCondensed-Regular.ttf` | Fira Sans Extra Condensed | President hero “The” / “Protocol” |
| `FiraSansExtraCondensed-SemiBold.ttf` | Fira Sans Extra Condensed | President hero “Imposter” |
| `JMH Typewriter.otf` | **JMH Typewriter** | President Room **descriptions** (body, labels, CTAs, footer) + Landing President “Enter Room” |

**Web load:** `@font-face` in `src/index.css`. Tailwind tokens: `font-maquire`, `font-fira-extra-condensed`, `font-jmh-typewriter`.

**License note:** Specialty faces may require commercial licenses from their foundries. Files here are for design-matching; replace with properly licensed copies before production shipping.
