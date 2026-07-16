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
| 6. Menu | Not started |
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

## Open questions

1. Footer blurb — 3–3 split across references, resolved on weak reasoning. Flip on request.
2. Home preview substitution — Wild Mushroom Soup for Seafood Risotto is my judgment.
3. Contact phone hours ("Mon – Sun: 10AM – 10PM") match neither hours set on their own page. Kept literal as call availability.
