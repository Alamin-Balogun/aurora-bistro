# Aurora Bistro — Design Spec

**Date:** 2026-07-15
**Status:** Awaiting review
**Type:** Portfolio/demo marketing site for a web dev agency

---

## 1. Overview

Aurora Bistro is a fictional premium restaurant website built as an agency portfolio piece. Six pages (Home, Menu, About, Reservations, Gallery, Contact) sharing a persistent navbar and footer, built on a real design-token system and a reusable component library.

The site is a sales artifact for the agency's own capabilities. Polish is the product. Where a tradeoff exists between "ships faster" and "reads as commercial-grade," choose the latter.

**Stack:** Next.js (App Router) + TypeScript, Tailwind CSS, Framer Motion, next/image, localStorage. No backend — forms validate and show success states client-side only.

---

## 2. Source of truth

Authority order, highest first:

1. **The six reference screenshots** (`docs/references/*.png`) — approved final designs. Pixel-match layout, spacing, copy, and hierarchy.
2. **The build prompt** — resolves gaps and states explicit values (e.g. menu prices).
3. **`Aurora_Bistro_Demo_Project_Documentation.docx`** — high-level only, and stale. It lists a "gallery preview" and "location" section on Home that the approved Home screenshot does not contain. Ignore where it conflicts.

The references are 1024×1536 full-page design renders, not browser screenshots. They establish layout and art direction. They are **not** a usable asset source — every embedded image is far below web resolution (dish thumbnails ~90px wide).

---

## 3. Canonical data — resolving reference conflicts

The six references disagree with each other on shared content. This is not ambiguity to fill with judgment; it is the same component rendering different data on different pages. Reproducing all six literally would require the "shared" footer to take content as props per page and the dish data to be duplicated — which defeats the reusability the piece exists to demonstrate.

**Decision: canonicalize.** One source of truth per fact, rendered everywhere.

- `lib/data/site.ts` — hours, socials, blurb, contact details
- `lib/data/menu.ts` — dishes, prices, categories, badges

### 3.1 Conflicts and resolutions

| Fact | Variant A | Variant B | Canonical | Rationale |
|---|---|---|---|---|
| Footer hours | Mon–Fri 11–11, Sat 10–12AM, Sun 10–10 *(Home, Menu, About)* | Mon–Thu 11–10, Fri–Sat 11–11, Sun 10–10 *(Reservations, Gallery, Contact)* | **B** | B is the only variant appearing in page *body* content (Reservations hours card, Contact info bar), not just footers — indicating newer intent. |
| Footer blurb | "Fine dining, exceptional service, and unforgettable moments. Welcome to Aurora Bistro." *(Home, Gallery, Contact)* | "A place where culinary artistry meets warm hospitality. We can't wait to welcome you." *(Menu, About, Reservations)* | **A** | Even 3–3 split. A appears on Home, the flagship brand-statement page. Low-confidence call — easy to flip. |
| Footer socials | Facebook, Instagram, Twitter, **TikTok** *(Home)* | Facebook, Instagram, Twitter, **Pinterest** *(all others)* | **B** | 5 of 6 references. |
| Grilled Ribeye price | **$38.00** *(Home featured card)* | **$36.00** *(Menu)* | **$36.00** | Matches Menu page and the build prompt's explicit price list. |
| Burrata | "Burrata **Salad** $16" *(Home preview)* | "Burrata **Caprese** $14" *(Menu Starters)* | **Caprese $14** | Matches Menu and prompt. |
| Lamb Chops | **$36** *(Home preview)* | **$32** *(Menu Mains)* | **$32** | Matches Menu and prompt. |
| Tiramisu | "Tiramisu $12" *(Home preview)* | "Classic Tiramisu $11" *(Menu Desserts)* | **Classic Tiramisu $11** | Matches Menu and prompt. |
| Seafood Risotto $30 *(Home preview)* | — | Absent from Menu and prompt | **Dropped** | Has no canonical menu entry. See 3.2. |

### 3.2 Home "A World of Flavors" preview

The reference shows five cards spanning Starter / Main / Main / Dessert / Drink. Dropping Seafood Risotto leaves a gap, and no unused Main remains (Salmon, Ribeye, and Truffle Pasta are all consumed by Chef's Special Selection above).

**Canonical five:** Burrata Caprese $14 · Lamb Chops $32 · Wild Mushroom Soup $11 · Classic Tiramisu $11 · Signature Cocktail $14

Preserves the reference's category spread and avoids duplicating Chef's Special. Wild Mushroom Soup fills the risotto slot — creamy, visually closest. **This is a judgment call and the weakest link in the canonicalization; flag for review.**

### 3.3 Known residual

Contact's info bar prints "Mon – Sun: 10AM – 10PM" under **PHONE**, matching neither hours set on its own page. Read as *phone* availability rather than dining hours, it isn't strictly a conflict. **Kept literal.** Flagged as a possible design error worth confirming.

### 3.4 Deviation log

Every place the build intentionally differs from a screenshot is recorded in `PROGRESS.md` under "Deviations from reference," with page, element, reference value, shipped value, and reason. Reviewable in one place at any time.

---

## 4. Design tokens

### 4.1 Theming mechanism

Semantic CSS custom properties mapped into the Tailwind theme, with `[data-theme]` swapping values underneath:

```
bg-surface   text-primary   text-accent      ← authored once per element
    ↑
:root[data-theme="dark"]  { --surface:#1A1A1A; --accent-text:#C8A96A; }
:root[data-theme="light"] { --surface:#FFFFFF; --accent-text:#8A6D2F; }
```

Rejected: Tailwind's `dark:` class variant. Across six pages it means hundreds of duplicated declarations (`bg-white dark:bg-[#1A1A1A]`), and light mode silently drifts the moment one twin is forgotten. The token layer is also the better portfolio artifact — it *is* the design system, and light mode becomes a data change rather than a markup change.

### 4.2 Color

| Token | Dark | Light | Notes |
|---|---|---|---|
| `--bg` | `#0F0F0F` | `#FAF7F1` | warm ivory |
| `--surface` | `#1A1A1A` | `#FFFFFF` | cards |
| `--text-primary` | `#FFFFFF` | `#1A1614` | |
| `--text-muted` | `#A0A0A0` | `#6B6259` | |
| `--accent-text` | `#C8A96A` | `#8A6D2F` | **see 4.3** |
| `--accent-fill` | `#C8A96A` | `#C8A96A` | buttons; dark text on top |
| `--border` | `rgb(255 255 255 / 0.08)` | `rgb(26 22 20 / 0.10)` | hairlines |

### 4.3 The gold contrast problem

Brand gold `#C8A96A` on ivory `#FAF7F1` is **2.1:1** — far below the 4.5:1 AA floor. Gold eyebrow labels appear on every section of every page, so this is load-bearing, not a corner case.

Gold therefore splits into two roles:

| Role | Dark | Light | Contrast (dark / light) |
|---|---|---|---|
| Gold **as text** — eyebrows, prices, links | `#C8A96A` | `#8A6D2F` | 8.6:1 / 4.6:1 — both pass AA |
| Gold **as fill** — primary buttons, dark text on top | `#C8A96A` | `#C8A96A` | unchanged; brand intact |

The accent stays visually identical where it carries the brand, and darkens only where it must carry text.

### 4.4 Type

- **Headings:** Playfair Display. Display pattern is white/primary first line + *italic gold* second line. Used on every hero and section heading.
- **Body:** Poppins.
- **Eyebrow:** Poppins, uppercase, letter-spaced, `--accent-text`, small, with flanking dashes.
- **Signature:** script face for the chef's signature (About + Home).
- Loaded via `next/font` — self-hosted, no layout shift.

### 4.5 Other

- Radius: cards 12–16px
- Motion: fade/slide-up on section reveal, slight lift/scale + border glow on card hover, underline sweep on nav links. All gated behind `prefers-reduced-motion`.

---

## 5. Component library

Built before any page. Each is independently understandable and testable.

| Component | Responsibility |
|---|---|
| `Navbar` | Sticky. Wordmark + underline flourish, center links w/ gold active underline, theme toggle, bordered "BOOK A TABLE". Hamburger drawer < md. |
| `Footer` | 5-col: brand+socials, Quick Links, Opening Hours, Contact, Newsletter. Copyright bar. Reads `site.ts` — **takes no content props.** |
| `ThemeToggle` | Sun/moon. Persists to localStorage. Pre-hydration inline script prevents flash. |
| `Button` | `primary` (gold fill, dark text) \| `secondary` (gold outline). Optional arrow. |
| `Eyebrow` | Gold uppercase label w/ flanking dashes. |
| `SectionHeading` | Eyebrow + Playfair heading (primary line + italic gold line). |
| `DishCard` | Image, name, badge, description, gold price, favorite heart. `variant="card" \| "row"`. |
| `StatBlock` | Icon + number + label. |
| `FavoriteHeart` | localStorage-backed toggle. Hydration-safe. |
| `Lightbox` | Gallery. Keyboard nav, focus trap, Esc to close. |
| `Reveal` | Framer Motion scroll-reveal wrapper. |

---

## 6. Pages

Layout, spacing, copy, and hierarchy come from the corresponding reference screenshot. Section inventories are in the build prompt §4 and are not restated here. Page-specific behavior:

- **Home** — 8 sections. Longest page. Testimonial carousel (dots, prev/next). Chef's Special = 4 `DishCard`s; preview = 5 `DishCard`s + pill category filter.
- **Menu** — Sticky category tab bar w/ icons. Four labeled category sections, 2-col `DishCard variant="row"`. Client-side filter, animated. Favorites persist.
- **About** — Layered image pair (storefront + overlapping plating close-up). Chef bio + portrait + pull-quote. 4-col values grid w/ vertical dividers. Awards + ambiance split.
- **Reservations** — Booking form: name, email, phone, guests, date, time, optional notes. Real client-side validation, visible success state. Right rail: branded photo card, hours (from `site.ts`), 4-item info checklist.
- **Gallery** — Filter pills (All/Food/Interior/Drinks/Events). 3-col masonry, 12 images. Real lightbox on click.
- **Contact** — 4-col info bar. Message form w/ subject dropdown, validation, success state. Stylized map graphic w/ gold pin + overlaid "Visit Us" card.

---

## 7. Imagery

All imagery is generated (Higgsfield `nano_banana_pro`). Art direction: moody, warm-toned, dark, shallow depth of field, dramatic low-key lighting — matching the references.

### 7.1 Budget

**2 credits per image** (verified — same at 1k and 2k). **Balance: 66 credits.**

Essential unique set is **~28 images** (16 dishes + ~12 scenes, per 7.2). The 3 probe images are chosen to be assets the site needs anyway — one dish, one interior, one hero — so on approval they count toward the 28 rather than being thrown away.

| | Images | Credits |
|---|---|---|
| Style probe (Phase 1) | 3 | 6 |
| Remaining essentials | ~25 | 50 |
| Retry buffer | ~5 | 10 |
| **Total** | **~33** | **66** |

The budget is fully consumed. **There is no room for a second art direction.** Hence the Phase 1 probe gate: 3 images (one dish, one interior, one hero) are approved before the remaining ~60 credits are committed.

If the probe misses and a second direction is needed, the build pauses for a top-up. I will flag when credits run low rather than burning out mid-build.

### 7.2 Reuse strategy

Reuse is required to fit the budget, not an optimization:

- Gallery's 12 images mostly re-crop dish and interior shots already generated (~4 new)
- Contact's events plate = the same image as Reservations' events plate (identical in both references)
- Contact "Visit Us" thumbnail reuses the About interior
- Chef portrait shared between Home and About

Approximate unique set: 16 dishes + ~12 scenes.

---

## 8. Technical requirements

- Semantic HTML: `nav`/`main`/`section`/`footer` landmarks, correct heading hierarchy, one `h1` per page
- Dark/light toggle, persisted, no flash on load
- Framer Motion scroll reveals, `prefers-reduced-motion` respected
- Menu + Gallery filtering client-side and animated
- Favorites persist via localStorage
- All forms: real client-side validation, visible success state, no backend
- Responsive: nav → hamburger drawer, stat rows wrap, side-by-side sections stack
- Accessible: alt text, visible focus states, AA contrast **in both themes**, keyboard-navigable nav/menu/lightbox

---

## 9. Out of scope (YAGNI)

- Backend, database, real form submission, real email
- Real reservation availability logic
- CMS
- Auth
- i18n
- Real map integration (the reference is a stylized graphic, not an embed)
- "Watch our story" video playback — play button is decorative per the references

---

## 10. Phases

| # | Phase | Gate |
|---|---|---|
| 0 | Scaffold + tokens | Both themes verified, contrast checked |
| 1 | **Style probe** | **User approves art direction before credits are committed** |
| 2 | Shell + components | Navbar/Footer/primitives |
| 3 | Home | Taste QA vs reference, both themes |
| 4 | Menu | + favorites persist across reload |
| 5 | About | Taste QA |
| 6 | Reservations | + form validation |
| 7 | Gallery | + lightbox keyboard nav |
| 8 | Contact | + form validation |
| 9 | Polish | Cross-page a11y + responsive sweep |

Each page phase ends with a taste/design-QA pass against its reference — spacing rhythm, type scale, contrast, hover/focus states, motion feel — **in both themes**. No page is reported done until it passes. `PROGRESS.md` is updated at every phase boundary with status, next steps, open questions, and the running deviation log.

---

## 11. Open items

1. **Footer blurb** (§3.1) — 3–3 split, resolved on weak reasoning. Flip if you have a preference.
2. **Home preview substitution** (§3.2) — Wild Mushroom Soup replacing Seafood Risotto is my judgment.
3. **Contact phone hours** (§3.3) — possible design error, kept literal.
4. **Git** — not initialized in this directory. Spec is uncommitted. Say the word and I'll `git init` and commit.
