# KairoFlow Lab — Award rebuild

Static, dependency-free site (`work/kairoflow-award/`). No build step. Open `index.html` or serve the folder with any static host.

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Studio home: hero with live payout simulator, Bento showcase, packages ($649 / $999 / $149), 4-day process, case studies, embed lab, FAQ, CTA |
| `services.html` | Services deep-dive: packages, comparison table, what's included, process, embed lab (script / iframe / react) + full preview modal, case studies, ordering flow, FAQ |
| `mor-simulator.html` | **MoR & Payment Margin Simulator** — Stripe direct, Stripe Managed Payments, Polar, Paddle, Lemon Squeezy, Gumroad. Sliders: price, units, VAT, refund, intl cards, subscription, FX. SVG bar chart, focus breakdown, donut, table, auto-filled embed snippet |
| `saas-architect.html` | **SaaS Pricing Tier & ARR Architect** — 3 editable tier prices, elasticity-based mix, traffic, CVR, churn, annual mix/discount, CAC. Presets, 12-month MRR SVG chart, tier bars, LTV/CAC unit economics, comparison table, embed snippet |
| `creator-roi.html` | **Creator & Sponsor ROI Calculator** — YouTube / Instagram / TikTok / Newsletter, audience size, reach, CPM, ad slots, auto-priced sponsor rate, affiliate, digital product, growth. 12-month stacked SVG chart, stream bars, rate card, table, embed snippet |

## Shared assets

- `assets/style.css` — full design system ("Obsidian & Signal"): CSS tokens, dark default + light theme, fluid type, glass cards, bento, tiers, timeline, FAQ, embed frames, studio controls, modal, responsive breakpoints (1080 / 820 / 640), `prefers-reduced-motion`.
- `assets/app.js` — theme toggle with `localStorage`, scroll progress, sticky glass nav, mobile menu, IntersectionObserver reveals, pointer glow on cards, copy-to-clipboard, FAQ single-open, tabs, range painting, modal, number tween helpers (`window.KF`).
- `assets/fonts/` — self-hosted latin subsets: Inter Tight (variable), Instrument Serif (italic accent), JetBrains Mono. No external font requests.

## Design highlights

- **Type**: Inter Tight 300–800 display + Instrument Serif italic accent words + JetBrains Mono eyebrow/data labels.
- **Palette**: obsidian `#07080A` / signal lime `#D9FF57` / violet `#9C8CFF` / teal `#59E3C5`; light theme swaps to warm paper `#F4F1E8` with `--accent-strong #3B5600` for AA text contrast.
- **Motion**: aurora drift blobs, floating glass hero cards, marquee, scroll-reveal, pointer-tracked card glow, animated counters, SVG stroke/dash transitions — all disabled under `prefers-reduced-motion`.
- **Charts**: hand-built SVG (no chart libraries): horizontal bars, donut, area/line forecast, stacked columns, HTML+SVG hybrid bars.

## QA

Rendered and inspected with headless Chromium (Playwright) at 1440×1000 and 390×844, dark and light themes:
- zero page errors / console warnings on all 5 pages
- `scrollWidth === innerWidth` on all 5 pages at 390px (no horizontal overflow)
- screenshots in `_qa/`

## Brand / privacy

All copy and markup contain only `KairoFlow Lab`. No personal name, existing brand, account handle or old domain appears anywhere in the folder. Placeholder contact/embed domains (`hello@kairoflowlab.com`, `embed.kairoflowlab.com`) need to be activated or replaced before public launch.
