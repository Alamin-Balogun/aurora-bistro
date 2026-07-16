# Task 9: Menu page — Report

## Status: DONE

Commit SHA: filled in after commit (see bottom of this report / `git log -1`).

---

## Verbatim command output

### `npx tsc --noEmit`

```
npm notice run aurora-bistro@0.1.0 npx
npm notice run tsc --noEmit
```

(no errors — exit 0)

### `npx vitest run`

```
npm notice run aurora-bistro@0.1.0 npx
npm notice run vitest run

 RUN  v4.1.10 C:/Users/Hp/Documents/Aurora Bistro


 Test Files  5 passed (5)
      Tests  65 passed (65)
   Start at  19:43:03
   Duration  1.55s (transform 289ms, setup 603ms, import 652ms, tests 108ms, environment 4.53s)
```

### `npx eslint .`

```
npm notice run aurora-bistro@0.1.0 npx
npm notice run eslint .
```

(no errors — exit 0)

### `npx playwright test`

```
npm notice run aurora-bistro@0.1.0 npx
npm notice run playwright test

Running 14 tests using 4 workers

  ✓   2 tests\e2e\theme.spec.ts:6:7 › known baseline: dark OS preference › theme persists across reload (4.4s)
  ✓   4 tests\e2e\motion.spec.ts:109:7 › reduced-motion visitor › no hydration/console errors, and the fade still reaches full opacity (4.4s)
  ✓   1 tests\e2e\nav.spec.ts:3:5 › active link is marked on every page (5.3s)
  ✓   3 tests\e2e\favorites.spec.ts:3:5 › favorite persists across reload (6.4s)
  ✓   5 tests\e2e\theme.spec.ts:14:7 › known baseline: dark OS preference › no dark flash for a light-mode visitor (3.8s)
  ✓   7 tests\e2e\nav.spec.ts:16:5 › mobile drawer traps focus and closes on Escape (3.1s)
  ✓   6 tests\e2e\motion.spec.ts:171:7 › no-preference visitor › reveal still animates (fade + transform) for everyone else (5.0s)
  ✓   8 tests\e2e\favorites.spec.ts:12:5 › menu is keyboard navigable (3.8s)
  ✓   9 tests\e2e\theme.spec.ts:24:7 › light OS preference › falls back to OS preference when nothing is stored (3.5s)
  ✓  10 tests\e2e\nav.spec.ts:25:5 › mobile drawer restores focus to the hamburger button on Escape (3.4s)
  ✓  11 tests\e2e\favorites.spec.ts:32:7 › favorite heart colour (light mode) › filled heart resolves to accent-text, not raw accent-fill (4.0s)
  ✓  12 tests\e2e\theme.spec.ts:29:7 › light OS preference › stored theme wins over OS preference (2.6s)
  ✓  13 tests\e2e\nav.spec.ts:36:5 › mobile drawer restores focus to the hamburger button on close (X button) (2.6s)
  ✓  14 tests\e2e\nav.spec.ts:47:5 › footer renders canonical hours on every page (3.0s)

  14 passed (18.7s)
```

14 = 11 pre-existing + 3 in `favorites.spec.ts` (the brief's 2 required tests, plus the SHOULD computed-color heart check — see below). The brief's own count ("11 + 2 = 13") assumed the SHOULD was skipped or folded in; I implemented it as a third `test()`, so the true total is 14, all passing.

---

## Files touched

- `lib/data/menu.ts` — added `CATEGORY_ORDER` + `CATEGORY_LABELS`.
- `components/home/MenuPreview.tsx` — `FILTERS` now derives from that map (`'all'` prepended locally).
- `components/menu/MenuHero.tsx`, `CategoryTabs.tsx`, `CategorySection.tsx`, `MenuCta.tsx`, `section-id.ts` — new.
- `app/menu/page.tsx` — replaced the stub, composed the page.
- `tests/e2e/favorites.spec.ts` — new (2 required tests + 1 SHOULD test).
- `PROGRESS.md` — deviations logged.

---

## Deviations from the brief/reference (all logged in `PROGRESS.md` too)

1. **CategoryTabs "Main Courses" icon: `UtensilsCrossed`, not the reference's cloche/dome glyph.** `lucide-react` is pinned at `1.24.0` in this project and ships no serving-dome/cloche icon. `UtensilsCrossed` is the closest available semantic match. Low-stakes, purely cosmetic.

2. **MenuHero: solid `bg-bg` below `sm`, not the full gradient scrim, and this is the one I'd flag as the most important finding in this report.** I initially reused Home Hero's exact verified scrim (`from-bg via-bg/95 to-transparent`) reasoning that identical tokens + identical gradient stops = identical, already-proven contrast. That reasoning has a hole: it only holds if the text column stays left of the gradient's 50% "via" stop, which is true for Home's Hero at the widths it was checked against, but **not** at mobile widths, where the text container's content width is ~88% of the section (390px viewport − 2×24px padding = 342px). I caught this by actually screenshotting the mobile page and sampling the *rendered* pixel colors under the text (not just the theoretical `PHOTO_EXTREMES`, which understate the problem here since they're not literal photo colors at that exact spot): in light mode, backdrops behind the subcopy/feature-tag text ranged `#4e3f3d`–`#a78e80`, giving contrast ratios from **1.02:1 to 1.94:1** for `text-muted` and as low as **1.80:1** for `text-primary` — nowhere close to the 4.5:1 floor. Fix: below `sm`, the scrim div drops the gradient and paints a fully opaque `bg-bg` (the same solid token pairing already proven AA-safe by `tests/unit/contrast.test.ts`); from `sm:` up it reverts to the original gradient. This means the hero photo is invisible on mobile (a real visual deviation from the reference, which is a desktop screenshot) — text legibility took priority per the Global Constraints' contrast requirement. **Home's Hero (`components/home/Hero.tsx`, Task 8) has the identical latent gap** — I did not touch it, since it's a different task's already-shipped, already-tested component and fixing it is out of Task 9's scope, but it should get the same treatment at some point.

3. **CategoryTabs: `bg-surface/97`, not the brief's literal `bg-surface/90`.** The brief's Step 2 specifies `/90` by name. I checked it with `composite()` per the Global Constraints (the tab bar sticks over scrolling `CategorySection` content, and a `DishCard` row's 80–96px thumbnail can pass directly underneath it mid-scroll) and found a real failure: composited over `PHOTO_EXTREMES.shadow` in light mode, the active tab's `text-accent` label (12px — normal text, not "large text", so 4.5:1 applies, not the 3:1 graphical-control floor) measured **3.95:1**. Bumped to `/97`; recomputed worst case **4.59:1** (light/shadow), everything else higher. Full numbers below.

4. **Bottom CTA background photo path**: `/images/scenes/cta-reserve.jpg`, which doesn't exist — 404s quietly, same as `CtaBanner.tsx`'s `cta-table.jpg`. This matches the brief's own expectation ("The bottom-CTA background photo will 404 until Task 10 — fine") and the existing Home pattern; not logged as a PROGRESS.md deviation, just noting the chosen path.

## Observation (not a Task 9 deviation, flagged for follow-up)

`Navbar` overflows horizontally at exactly 768px viewport width — `document.documentElement.scrollWidth` measures 824px in a 768px viewport, clipping the "Book a Table" button, on **both** `/` and `/menu`. This is the `sm`–`md` gap: at ≥768px the desktop nav links (`md:flex`) and the button are both asked to render in one row, and there isn't room. Confirmed via direct DOM measurement, not just visual inspection. Pre-existing in `components/layout/Navbar.tsx` from an earlier task; out of scope here, logged in `PROGRESS.md`'s Open Questions.

---

## IntersectionObserver hydration safety

- Initial state: `useState<Category>(CATEGORY_ORDER[0])` — deterministic, identical on server and the first client render. Nothing reads `window`, `document`, or scroll position during render.
- The `IntersectionObserver` (and a small supplementary `scroll` listener, see below) is created entirely inside `useEffect`, which only runs after the first commit — strictly client-side, strictly post-hydration. There is no render-time branch on any client-only value, so there's no way for server and client markup to disagree (the bug class `Reveal.tsx`'s history documents).
- Extra robustness I added beyond the brief's literal ask: a plain `scroll` listener that forces `active` back to `CATEGORY_ORDER[0]` whenever `window.scrollY` is above the first section (i.e., still within `MenuHero`). Without it, I found a real (minor) bug while taking taste-pass screenshots: `MenuHero` is taller than the `IntersectionObserver`'s observing band, so at `scrollY === 0` no section has entered the band yet, and the observer alone never fires to restore "starters" — if a visitor scrolls to the bottom (landing on "Drinks") and then jumps straight back to the top via a scrollbar drag (not a gradual scroll), the tab stays stuck on "Drinks" until they scroll down again. The listener patches this without reading scroll position during render — it only runs inside the effect/event handler, post-mount, so it carries the same hydration guarantees as the observer itself.

---

## Computed-color heart check (the SHOULD)

Implemented, in `tests/e2e/favorites.spec.ts`, as a third test scoped to `colorScheme: 'light'`. First attempt read the color immediately after `heart.click()` and got a flaky mid-transition value (`rgb(121, 103, 70)` — an interpolation between the unfilled `text-muted` state and the filled `text-accent` state, since the heart's `<svg>` carries `transition-all`, a ~150ms CSS color transition). Fixed by polling with `expect.poll(...)` until the color settles, rather than sampling once. Final, passing assertion: the filled heart's `<svg>` computed `color` equals `rgb(138, 109, 47)` (`#8A6D2F`, `accent-text`), not the raw `accent-fill` `rgb(200, 169, 106)` (`#C8A96A`) — the exact Task 7 Critical this test exists to close the loop on. **Result: ran, passes.**

---

## Scrim / translucent-surface contrast numbers

All computed by hand with the same math `lib/contrast.ts` implements (`luminance`/`contrastRatio`/`composite`), cross-checked against `PHOTO_EXTREMES` (`shadow #141210`, `highlight #EDE6DA`), both themes.

**CategoryTabs — `bg-surface` at 97% over a passing thumbnail:**

| Theme | Photo extreme | Composited chip | `text-muted` | `text-accent` |
|---|---|---|---|---|
| dark | shadow | `#1a1a1a` | 6.66 | 7.74 |
| dark | highlight | `#202020` | 6.23 | 7.25 |
| light | shadow | `#f8f8f8` | 5.62 | **4.59** (worst case) |
| light | highlight | `#fefefe` | 5.92 | 4.83 |

(At the brief's literal `/90`, light/shadow `text-accent` was 3.95 — a real AA failure for 12px label text. `/97` clears 4.5 with margin.)

**MenuHero — `bg-bg/93`-equivalent... (n/a, see deviation 2)**: below `sm` the scrim is fully opaque (`bg-bg`, alpha 1 — not a blend, already covered by `tests/unit/contrast.test.ts`'s token-pair suite). From `sm:` up it's the unmodified, already-verified Home Hero gradient (light-mode `text-muted` worst case 5.06:1 against the near-black extreme, per `task-8-report.md`) — unchanged because the MenuHero text column at `sm:` and above stays within the same left-of-50% region Hero's own text column does.

**MenuCta — `bg-bg/93` (same as `CtaBanner`) plus a new element `CtaBanner` didn't have: the `text-accent` Calendar icon.** This needed its own check since it's a new color/scrim combination:

| Theme | Photo extreme | `text-accent` icon (3:1 floor, graphical control) |
|---|---|---|
| dark | shadow | 8.52 |
| dark | highlight | 7.40 |
| light | shadow | 3.95 |
| light | highlight | 4.52 |

Worst case (light/shadow) is 3.95:1 — clears the 3:1 graphical-control floor with margin. No change needed.

---

## Taste pass

Done with real Playwright screenshots (Chromium), both themes, at 390/768/1440, after programmatically scrolling the full page top-to-bottom first (so every `whileInView` `Reveal` had already fired before capture — confirmed no below-fold opacity:0 capture artifacts in the final screenshots).

Checked against `docs/references/menu.png`:
- Sticky tabs sit flush below the navbar at all three breakpoints, in both themes — verified both visually and via the `top-20` math (Navbar's own sticky box is `mt-4` + `h-16` = 80px = `top-20`).
- Scrollspy correctness verified by scrolling directly to `#category-desserts` and screenshotting: the DESSERTS tab shows the gold underline + `text-accent`, matching the section in view. (Also caught and fixed the scroll-to-top edge case described above.)
- Row cards match the reference layout (thumbnail, name + signature leaf/POPULAR badge inline, heart far right, description, price).
- Both POPULAR badges render (Norwegian Salmon, Grilled Ribeye Steak).
- "From $9.00" renders correctly for both wines (`priceFrom` via `formatPrice`).
- Spacing rhythm, section dividers, and focus rings (checked via `.focus()` + screenshot on a tab and confirmed the gold `outline-2` ring) all match the established site language.
- Mobile tab bar is horizontally scrollable (confirmed the DRINKS tab is reachable past the visible edge).
- Both themes read cleanly at all three breakpoints — see the two contrast findings above, both fixed before this pass.

---

## Uncertainties / judgment calls

- The mobile MenuHero fix (deviation 2) trades a real accessibility requirement against literal reference fidelity at a breakpoint the reference doesn't show. I'm confident in the direction (contrast is a Global Constraint, mobile hero photo visibility isn't), but flagging it as the most debatable call in this task.
- I did not touch `components/home/Hero.tsx` despite finding the same latent gap there, on the grounds that it's a different, already-shipped, already-tested component and out of this task's bounded scope. If that's wrong, it's a one-line follow-up (same fix, same reasoning).
- The roving-tabindex arrow-key handler also triggers a `scrollIntoView` + selection change (automatic activation), not just a focus move — the brief's phrasing ("ArrowRight/ArrowLeft move focus and selection") reads as intending this, and it's what the e2e test's single assertion (focus moved) is consistent with, but I want to flag the interpretation in case manual/deferred activation was intended instead.
