# Aurora Bistro — Build Progress

Spec: `docs/superpowers/specs/2026-07-15-aurora-bistro-design.md`
Plan: `docs/superpowers/plans/2026-07-15-aurora-bistro.md`

## Status

| Phase | State |
|---|---|
| 1. Scaffold + tokens | Done |
| 2. Canonical data | Done |
| 3. Style probe | Next — **needs your approval** |
| 4. Shell + components | Not started |
| 5. Home | Not started |
| 6. Menu | Done |
| 7. About | Not started |
| 8. Reservations | Not started |
| 9. Gallery | Not started |
| 10. Contact | Not started |
| 11. Polish | Not started |

## Deviations from reference

Every intentional difference from an approved screenshot. See spec §3.

| Page | Element | Reference | Shipped | Why |
|---|---|---|---|---|
| Home | Footer hours | Mon–Fri 11–11, Sat 10–12AM | Mon–Thu 11–10, Fri–Sat 11–11 | Canonical hours (spec §3.1). Footer is one shared component. |
| Menu, About | Footer hours | Mon–Fri 11–11, Sat 10–12AM | Mon–Thu 11–10, Fri–Sat 11–11 | Same. |
| Menu, About, Reservations | Footer blurb | "A place where culinary artistry…" | "Fine dining, exceptional service…" | Canonical blurb (spec §3.1). **Low-confidence call.** |
| Home | Footer socials | TikTok | Pinterest | 5 of 6 references use Pinterest. |
| Home | Featured: Ribeye price | $38.00 | $36.00 | Menu page + prompt both say $36. |
| Home | Preview: Burrata Salad $16 | Burrata Salad $16 | Burrata Caprese $14 | No canonical "Burrata Salad". |
| Home | Preview: Lamb Chops $36 | $36 | $32 | Menu page + prompt say $32. |
| Home | Preview: Tiramisu $12 | $12 | Classic Tiramisu $11 | Menu page + prompt say $11. |
| Home | Preview: Seafood Risotto $30 | Present | **Removed** → Wild Mushroom Soup $11 | No canonical entry. Substitution is a judgment call (spec §3.2). |
| Home | Testimonial carousel | 3 dots, 1 legible quote | 3 dots, 3 testimonials | Reference implies a 3-item carousel via its dot count but only ships copy for one. Two more (Daniel Cho, Emily Carter) authored in the same voice and added to `lib/data/testimonials.ts` so the carousel isn't stuck cycling through duplicates of itself. |
| Home | Hero scrim opacity | `from-bg via-bg/80 to-transparent` (spec) | `from-bg via-bg/95 to-transparent` | At /80, the weakest text stop fails AA in light mode against a near-black photo extreme (text-muted 3.62:1, needs 4.5; accent-text 2.95:1, needs 3:1 even as large text) *and* in dark mode against a near-white photo extreme (text-muted 4.34:1, needs 4.5) — a dark scrim isn't automatically safe just because it's dark; it still has to clear the bright end of the photo. /95 clears AA at both photo extremes in both themes with margin. See task-8-report.md for the full composite() workup. |
| Menu | CategoryTabs icon (Main Courses) | Cloche/serving-dome glyph | `UtensilsCrossed` (lucide-react) | lucide-react 1.24.0 has no cloche/dome icon. `UtensilsCrossed` is the closest available semantic stand-in. |
| Menu | MenuHero scrim, below `sm` only | Full-width `from-bg via-bg/95 to-transparent` gradient (matches Home Hero, desktop reference) | Solid opaque `bg-bg` below `sm`; the gradient only applies `sm:` and up | Empirical pixel-sampling of the rendered mobile screenshot (390px) found the text column's content width runs to ~88% of the section — well past the gradient's 50% "via" stop — where scrim opacity has already fallen toward the transparent "to" stop. Sampled light-mode backdrops there measured text-muted as low as 1.02:1 and text-primary at 1.80:1, nowhere near AA. Below `sm` the photo is dropped entirely in favour of the already-verified opaque `bg-bg`/token pairing; the gradient (and photo) return at `sm:` where the text column has room to stay left of the 50% stop. Home's Hero has the identical latent gap at narrow viewports — out of scope to fix here (Task 8's component); flagged in task-9-report.md. |
| Menu | CategoryTabs translucent background | `bg-surface/90 backdrop-blur` (brief step 2, literal) | `bg-surface/97 backdrop-blur` | The tab bar sticks over scrolling CategorySection content, and a DishCard row's thumbnail can pass directly underneath it mid-scroll. composite()'d against `PHOTO_EXTREMES.shadow` in light mode, the active tab's `text-accent` label (12px, not "large text", so the 4.5:1 floor applies, not 3:1) measured 3.95:1 at /90 — under AA. /97 clears it with margin (worst case 4.59:1). See task-9-report.md for the full workup. |

## Open questions

1. Footer blurb — 3–3 split across references, resolved on weak reasoning. Flip on request.
2. Home preview substitution — Wild Mushroom Soup for Seafood Risotto is my judgment.
3. Contact phone hours ("Mon – Sun: 10AM – 10PM") match neither hours set on their own page. Kept literal as call availability.
4. **Pre-existing, not from this task:** `Navbar` overflows horizontally (~824px of content in a 768px viewport, confirmed via `document.documentElement.scrollWidth`) at exactly the `sm`–`md` gap width — the desktop nav links (`md:flex`, shows at ≥768px) and the "Book a Table" button don't have enough room together at 768px, clipping the button. Reproduces on Home too (not Menu-specific), so it's a shared `components/layout/Navbar.tsx` gap from an earlier task, not something Task 9 introduced. Left unfixed — out of this task's scope — but worth a follow-up.
