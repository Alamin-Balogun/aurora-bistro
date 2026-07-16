# Aurora Bistro Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a six-page premium restaurant demo site that pixel-matches six approved design references, on a real design-token system with working light/dark theming.

**Architecture:** Next.js App Router. All theming flows through semantic CSS custom properties swapped by a `[data-theme]` attribute on `<html>`, surfaced to Tailwind v4 via `@theme`. All shared content lives in a canonical data layer (`lib/data/`) that the footer and dish cards read directly — no page retypes content (see Global Constraints for the exact rule). Pages compose a shared component library; no page defines its own primitives.

**Tech Stack:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, framer-motion 11, next/font, Vitest + React Testing Library, Playwright.

## Global Constraints

Copied verbatim from the spec. Every task's requirements implicitly include this section.

- **Colors — dark:** `--bg` `#0F0F0F` · `--surface` `#1A1A1A` · `--text-primary` `#FFFFFF` · `--text-muted` `#A0A0A0` · `--accent-text` `#C8A96A` · `--accent-fill` `#C8A96A` · `--border` `rgb(255 255 255 / 0.08)`
- **Colors — light:** `--bg` `#FAF7F1` · `--surface` `#FFFFFF` · `--text-primary` `#1A1614` · `--text-muted` `#6B6259` · `--accent-text` `#8A6D2F` · `--accent-fill` `#C8A96A` · `--border` `rgb(26 22 20 / 0.10)`
- **Gold splits into two roles.** `--accent-text` darkens to `#8A6D2F` in light mode (`#C8A96A` on ivory is 2.1:1, below AA). `--accent-fill` never changes — brand stays intact. Never use `--accent-fill` as a text color. Never use `--accent-text` as a large fill.
- **Contrast:** every text/background pairing meets WCAG AA (4.5:1 normal, 3:1 large) **in both themes**. Enforced by test, not by eye.
- **Fonts:** Playfair Display (headings), Poppins (body), script face (chef signature only). All via `next/font`, self-hosted, no layout shift.
- **Display heading pattern:** first line `--text-primary`, second line *italic* `--accent-text`. Used on every hero and section heading.
- **Radius:** cards 12–16px.
- **Motion:** all animation gated behind `prefers-reduced-motion`, via `<MotionConfig reducedMotion="user">` at the root layout. Reduced-motion users get an opacity fade but **no transform**. Components must NOT branch on `useReducedMotion()` to return a different element type — `useReducedMotion()` reads `matchMedia` synchronously during render, so a Fragment-vs-`motion.div` branch is a structural SSR hydration mismatch that remounts the subtree for exactly the users it means to protect. Render the same element on server and client; let `MotionConfig` strip the transform. (Revised after Task 5 review; supersedes the original "return children untouched" wording.)
- **Canonical data:** shared content comes from `lib/data/`, never from a page retyping it. `Footer` is a singleton and takes **no content props at all** — adding one is a plan violation. `DishCard` is a repeated list item, so it necessarily takes the dish it renders (`dish: Dish`); what it must not take is any prop that *overrides* canonical content (name, price, description, badge). The rule is "no page-authored content," not "no props" — those are different, and the original wording conflated them. (Clarified after Task 7 review, which correctly flagged that the constraint as written contradicted Task 7's own mandated interface.)
- **Contrast — translucent surfaces and call sites:** token-vs-token contrast is not sufficient evidence. Any translucent surface (an alpha-suffixed background utility) must be checked with `composite()` against what actually sits behind it — for chips over photography, both the near-black and near-white extremes, in both themes. Graphical controls are held to WCAG 1.4.11's 3:1, text to 4.5:1. A passing contrast suite proved nothing about `FavoriteHeart` until the component was bound to the tokens the suite had proven safe; prove the maths *and* bind the call site. (Added after Task 7 review.)
- **Canonical hours:** Mon–Thu 11:00 AM–10:00 PM · Fri–Sat 11:00 AM–11:00 PM · Sun 10:00 AM–10:00 PM
- **Canonical socials:** Facebook, Instagram, Twitter, Pinterest (not TikTok)
- **Canonical blurb:** "Fine dining, exceptional service, and unforgettable moments. Welcome to Aurora Bistro."
- **Canonical prices:** Ribeye $36 · Lamb Chops $32 · Burrata Caprese $14 · Classic Tiramisu $11. No Seafood Risotto.
- **No backend.** Forms validate client-side and show a success state. Nothing is sent.
- **Deviation log:** any intentional difference from a reference screenshot is appended to `PROGRESS.md` → "Deviations from reference" in the same commit that introduces it.
- **Image budget:** 2 credits/image, 66 total. Never generate outside a task that budgets for it.

---

## File Structure

```
app/
  layout.tsx              root layout: fonts, theme script, Navbar, Footer
  globals.css             token definitions, both themes, @theme mapping
  page.tsx                Home
  menu/page.tsx  about/page.tsx  reservations/page.tsx
  gallery/page.tsx  contact/page.tsx
components/
  layout/    Navbar MobileDrawer Footer ThemeToggle ThemeScript
  ui/        Button Eyebrow SectionHeading DishCard StatBlock
             FavoriteHeart Reveal Lightbox Field
  home/      Hero StatsBar FeaturedDishes StorySection MenuPreview
             ChefSpotlight Testimonials CtaBanner
  menu/      MenuHero CategoryTabs CategorySection
  about/     AboutHero PassionSection ChefBio ValuesGrid AwardsAmbiance
  reservations/  ReservationHero ReservationForm InfoRail EventsBanner
  gallery/   GalleryHero GalleryFilter MasonryGrid InstagramStrip
  contact/   ContactHero InfoBar ContactForm MapCard
lib/
  data/      site.ts menu.ts stats.ts gallery.ts testimonials.ts
  theme.ts        Theme type, storage key, resolve helpers
  favorites.ts    useFavorites hook (localStorage)
  validation.ts   pure validators, no React
  contrast.ts     WCAG ratio math (test support + CI gate)
tests/
  unit/      contrast.test.ts validation.test.ts favorites.test.ts
             menu-filter.test.ts site-data.test.ts
  e2e/       theme.spec.ts lightbox.spec.ts forms.spec.ts
public/images/  dishes/ scenes/
PROGRESS.md
```

**Boundary rationale:** `lib/` is pure and React-free except `favorites.ts` — so validators and contrast math are testable without a DOM. Page-section components live under their page's folder because they change together with that page and nowhere else. Only `components/ui/` and `components/layout/` are shared, which keeps the reuse surface small and honest.

---

## Task 1: Scaffold, tokens, and the contrast gate

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `lib/contrast.ts`, `vitest.config.ts`
- Test: `tests/unit/contrast.test.ts`

**Interfaces:**
- Consumes: nothing (first task)
- Produces: `contrastRatio(hex1: string, hex2: string): number`, `TOKENS: Record<'dark'|'light', Record<string,string>>` exported from `lib/contrast.ts`. Tailwind utilities `bg-bg bg-surface text-primary text-muted text-accent bg-accent-fill border-hairline`.

- [ ] **Step 1: Scaffold the app**

```bash
npx create-next-app@latest . --typescript --tailwind --app --no-src-dir --import-alias "@/*" --eslint --turbopack
npm install framer-motion@^11
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

Answer "yes" to overwriting only if prompted about `.gitignore`; keep our version if asked.

- [ ] **Step 2: Write the failing contrast test**

This is the gate that makes the light theme honest. It encodes the exact spec numbers.

`tests/unit/contrast.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { contrastRatio, TOKENS } from '@/lib/contrast';

describe('contrastRatio', () => {
  it('computes known reference pairs', () => {
    expect(contrastRatio('#FFFFFF', '#000000')).toBeCloseTo(21, 1);
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBeCloseTo(1, 1);
  });

  it('proves brand gold fails as text on light bg (the reason accent splits)', () => {
    expect(contrastRatio('#C8A96A', '#FAF7F1')).toBeLessThan(4.5);
  });
});

describe('token contrast meets WCAG AA in both themes', () => {
  const pairs: Array<[string, string]> = [
    ['text-primary', 'bg'],
    ['text-primary', 'surface'],
    ['text-muted', 'bg'],
    ['text-muted', 'surface'],
    ['accent-text', 'bg'],
    ['accent-text', 'surface'],
  ];

  for (const theme of ['dark', 'light'] as const) {
    for (const [fg, bg] of pairs) {
      it(`${theme}: ${fg} on ${bg} >= 4.5`, () => {
        const ratio = contrastRatio(TOKENS[theme][fg], TOKENS[theme][bg]);
        expect(ratio).toBeGreaterThanOrEqual(4.5);
      });
    }

    it(`${theme}: dark text on accent-fill >= 4.5 (button legibility)`, () => {
      const ratio = contrastRatio('#0F0F0F', TOKENS[theme]['accent-fill']);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });
  }
});
```

- [ ] **Step 3: Run it and watch it fail**

```bash
npx vitest run tests/unit/contrast.test.ts
```
Expected: FAIL — `Cannot find module '@/lib/contrast'`.

- [ ] **Step 4: Implement the contrast math and token table**

`lib/contrast.ts`:
```ts
export const TOKENS = {
  dark: {
    'bg': '#0F0F0F',
    'surface': '#1A1A1A',
    'text-primary': '#FFFFFF',
    'text-muted': '#A0A0A0',
    'accent-text': '#C8A96A',
    'accent-fill': '#C8A96A',
  },
  light: {
    'bg': '#FAF7F1',
    'surface': '#FFFFFF',
    'text-primary': '#1A1614',
    'text-muted': '#6B6259',
    'accent-text': '#8A6D2F',
    'accent-fill': '#C8A96A',
  },
} as const satisfies Record<string, Record<string, string>>;

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(hex1: string, hex2: string): number {
  const l1 = luminance(hex1);
  const l2 = luminance(hex2);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}
```

Add `vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  test: { environment: 'jsdom', globals: true, setupFiles: ['./tests/setup.ts'] },
  resolve: { alias: { '@': path.resolve(__dirname, '.') } },
});
```

`tests/setup.ts`:
```ts
import '@testing-library/jest-dom/vitest';
```

Add to `package.json` scripts: `"test": "vitest run"`, `"test:watch": "vitest"`.

- [ ] **Step 5: Run and verify it passes**

```bash
npx vitest run tests/unit/contrast.test.ts
```
Expected: PASS, 15 tests. **If `text-muted` on `surface` fails in light mode, adjust `#6B6259` darker until it passes — do not lower the threshold.**

- [ ] **Step 6: Define the tokens in CSS**

`app/globals.css` — Tailwind v4 CSS-first config. Values MUST match `TOKENS` in `lib/contrast.ts` exactly.

**Naming rule — do not collapse these.** Raw tokens use bare names (`--bg`); the `@theme inline` block maps them to Tailwind's `--color-*` namespace. The two namespaces MUST stay distinct. Writing `--color-bg: var(--color-bg)` is self-referential and silently resolves to nothing.

```css
@import "tailwindcss";

/* Raw tokens — bare names, swapped by [data-theme]. */
:root, :root[data-theme="dark"] {
  --bg: #0F0F0F;
  --surface: #1A1A1A;
  --text-primary: #FFFFFF;
  --text-muted: #A0A0A0;
  --accent-text: #C8A96A;
  --accent-fill: #C8A96A;
  --hairline: rgb(255 255 255 / 0.08);
}

:root[data-theme="light"] {
  --bg: #FAF7F1;
  --surface: #FFFFFF;
  --text-primary: #1A1614;
  --text-muted: #6B6259;
  --accent-text: #8A6D2F;
  --accent-fill: #C8A96A;
  --hairline: rgb(26 22 20 / 0.10);
}

/* Map raw tokens into Tailwind's namespace. Names differ by design. */
@theme inline {
  --color-bg: var(--bg);
  --color-surface: var(--surface);
  --color-primary: var(--text-primary);
  --color-muted: var(--text-muted);
  --color-accent: var(--accent-text);
  --color-accent-fill: var(--accent-fill);
  --color-hairline: var(--hairline);
  --radius-card: 14px;
}

html { background: var(--bg); color: var(--text-primary); }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

This yields `bg-bg bg-surface text-primary text-muted text-accent bg-accent-fill border-hairline rounded-card`.

- [ ] **Step 7: Wire fonts and the root layout**

`app/layout.tsx`:
```tsx
import type { Metadata } from 'next';
import { Playfair_Display, Poppins } from 'next/font/google';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
  style: ['normal', 'italic'],
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Aurora Bistro',
  description: 'Fine dining, exceptional service, and unforgettable moments.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning
          className={`${playfair.variable} ${poppins.variable}`}>
      <body className="bg-bg text-primary font-[family-name:var(--font-poppins)] antialiased">
        {children}
      </body>
    </html>
  );
}
```

Add to the `@theme inline` block in `globals.css`:
```css
  --font-serif: var(--font-playfair);
  --font-sans: var(--font-poppins);
```

- [ ] **Step 8: Verify both themes render**

Replace `app/page.tsx` with a temporary swatch board rendering every token as a labeled chip.

```bash
npm run dev
```
Open `http://localhost:3000`. In devtools set `<html data-theme="light">`. Expected: background flips to ivory, gold text darkens visibly, gold buttons stay `#C8A96A`. Both readable.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "Scaffold Next.js app with themed design tokens

Tokens are semantic CSS custom properties swapped by [data-theme], so
color is authored once per element and light mode is a data change.

contrast.test.ts asserts every token pairing clears WCAG AA in both
themes, including the case that forced accent to split into text and
fill roles: brand gold on ivory is 2.1:1.

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 2: Canonical data layer

**Files:**
- Create: `lib/data/site.ts`, `lib/data/menu.ts`, `lib/data/stats.ts`, `lib/data/testimonials.ts`
- Test: `tests/unit/site-data.test.ts`, `tests/unit/menu-filter.test.ts`

**Interfaces:**
- Consumes: nothing
- Produces:
  - `SITE: { blurb: string; hours: Array<{days:string; time:string}>; socials: Array<{name:string; href:string}>; address: {line1:string; line2:string}; phone: string; email: string; quickLinks: Array<{label:string; href:string}> }`
  - `Dish: { id:string; name:string; description:string; price:number; priceFrom?:boolean; category:Category; badge?:'popular'; signature?:boolean; image:string }`
  - `Category = 'starters'|'mains'|'desserts'|'drinks'`
  - `MENU: Dish[]`, `dishesByCategory(c: Category): Dish[]`, `dishById(id: string): Dish | undefined`, `formatPrice(d: Dish): string`
  - `STATS: Array<{icon:string; value:string; label:string}>`
  - `TESTIMONIALS: Array<{quote:string; name:string; stars:number; avatar:string}>`

- [ ] **Step 1: Write the failing data tests**

These lock the canonicalization decisions so a later edit can't silently reintroduce a conflict.

`tests/unit/site-data.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { SITE } from '@/lib/data/site';

describe('canonical site data', () => {
  it('uses the Mon-Thu hours variant', () => {
    expect(SITE.hours).toEqual([
      { days: 'Monday - Thursday', time: '11:00 AM - 10:00 PM' },
      { days: 'Friday - Saturday', time: '11:00 AM - 11:00 PM' },
      { days: 'Sunday', time: '10:00 AM - 10:00 PM' },
    ]);
  });

  it('uses Pinterest, not TikTok', () => {
    const names = SITE.socials.map((s) => s.name);
    expect(names).toContain('Pinterest');
    expect(names).not.toContain('TikTok');
  });

  it('uses the canonical blurb', () => {
    expect(SITE.blurb).toBe(
      'Fine dining, exceptional service, and unforgettable moments. Welcome to Aurora Bistro.'
    );
  });
});
```

`tests/unit/menu-filter.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { MENU, dishesByCategory, dishById, formatPrice } from '@/lib/data/menu';

describe('canonical menu data', () => {
  it('prices the ribeye at 36, not 38', () => {
    expect(dishById('grilled-ribeye-steak')?.price).toBe(36);
  });

  it('prices lamb chops at 32, not 36', () => {
    expect(dishById('lamb-chops')?.price).toBe(32);
  });

  it('has no seafood risotto', () => {
    expect(MENU.find((d) => d.id === 'seafood-risotto')).toBeUndefined();
  });

  it('has burrata caprese at 14, not burrata salad at 16', () => {
    expect(dishById('burrata-caprese')?.price).toBe(14);
    expect(dishById('burrata-salad')).toBeUndefined();
  });

  it('has exactly four dishes per category', () => {
    for (const c of ['starters', 'mains', 'desserts', 'drinks'] as const) {
      expect(dishesByCategory(c)).toHaveLength(4);
    }
  });

  it('gives every dish a unique id', () => {
    expect(new Set(MENU.map((d) => d.id)).size).toBe(MENU.length);
  });
});

describe('formatPrice', () => {
  it('formats a fixed price', () => {
    expect(formatPrice(dishById('grilled-ribeye-steak')!)).toBe('$36.00');
  });

  it('prefixes "From" for open-ended prices', () => {
    expect(formatPrice(dishById('red-wine')!)).toBe('From $9.00');
  });
});
```

- [ ] **Step 2: Run and watch them fail**

```bash
npx vitest run tests/unit/site-data.test.ts tests/unit/menu-filter.test.ts
```
Expected: FAIL — modules not found.

- [ ] **Step 3: Implement `lib/data/site.ts`**

```ts
export const SITE = {
  blurb:
    'Fine dining, exceptional service, and unforgettable moments. Welcome to Aurora Bistro.',
  hours: [
    { days: 'Monday - Thursday', time: '11:00 AM - 10:00 PM' },
    { days: 'Friday - Saturday', time: '11:00 AM - 11:00 PM' },
    { days: 'Sunday', time: '10:00 AM - 10:00 PM' },
  ],
  socials: [
    { name: 'Facebook', href: '#' },
    { name: 'Instagram', href: '#' },
    { name: 'Twitter', href: '#' },
    { name: 'Pinterest', href: '#' },
  ],
  address: { line1: '123 Aurora Street', line2: 'New York, NY 10001' },
  phone: '+1 (212) 555-7890',
  email: 'info@aurorabistro.com',
  phoneHours: 'Mon - Sun: 10AM - 10PM',
  quickLinks: [
    { label: 'Home', href: '/' },
    { label: 'Menu', href: '/menu' },
    { label: 'About', href: '/about' },
    { label: 'Gallery', href: '/gallery' },
    { label: 'Reservations', href: '/reservations' },
    { label: 'Contact', href: '/contact' },
  ],
} as const;
```

`phoneHours` is kept literal per spec §3.3 — it reads as call availability, not dining hours.

- [ ] **Step 4: Implement `lib/data/menu.ts`**

Descriptions are transcribed verbatim from the Menu reference (`docs/references/menu.png`).

```ts
export type Category = 'starters' | 'mains' | 'desserts' | 'drinks';

export type Dish = {
  id: string;
  name: string;
  description: string;
  price: number;
  priceFrom?: boolean;
  category: Category;
  badge?: 'popular';
  signature?: boolean;
  image: string;
};

export const MENU: Dish[] = [
  { id: 'bruschetta-al-pomodoro', name: 'Bruschetta al Pomodoro', category: 'starters', price: 12, signature: true,
    description: 'Grilled bread with fresh tomatoes, basil, garlic, olive oil, and balsamic glaze.',
    image: '/images/dishes/bruschetta.jpg' },
  { id: 'burrata-caprese', name: 'Burrata Caprese', category: 'starters', price: 14, signature: true,
    description: 'Creamy burrata with heirloom tomatoes, arugula, and basil pesto.',
    image: '/images/dishes/burrata-caprese.jpg' },
  { id: 'crispy-calamari', name: 'Crispy Calamari', category: 'starters', price: 13,
    description: 'Lightly fried calamari served with spicy marinara sauce and lemon aioli.',
    image: '/images/dishes/calamari.jpg' },
  { id: 'wild-mushroom-soup', name: 'Wild Mushroom Soup', category: 'starters', price: 11, signature: true,
    description: 'Creamy wild mushroom soup with truffle oil and parmesan crisps.',
    image: '/images/dishes/mushroom-soup.jpg' },

  { id: 'norwegian-salmon', name: 'Norwegian Salmon', category: 'mains', price: 28, badge: 'popular',
    description: 'Pan-seared salmon with lemon herb sauce, asparagus, and mashed potatoes.',
    image: '/images/dishes/salmon.jpg' },
  { id: 'grilled-ribeye-steak', name: 'Grilled Ribeye Steak', category: 'mains', price: 36, badge: 'popular',
    description: 'Prime ribeye grilled to perfection served with garlic butter, roasted vegetables, and smashed potatoes.',
    image: '/images/dishes/ribeye.jpg' },
  { id: 'truffle-pasta', name: 'Truffle Pasta', category: 'mains', price: 24, signature: true,
    description: 'Creamy pasta tossed in truffle sauce with wild mushrooms and parmesan.',
    image: '/images/dishes/truffle-pasta.jpg' },
  { id: 'lamb-chops', name: 'Lamb Chops', category: 'mains', price: 32,
    description: 'Grilled lamb chops with rosemary garlic sauce, baby carrots, and herbed couscous.',
    image: '/images/dishes/lamb-chops.jpg' },

  { id: 'chocolate-lava-cake', name: 'Chocolate Lava Cake', category: 'desserts', price: 12,
    description: 'Warm chocolate cake with a rich molten center, served with vanilla ice cream.',
    image: '/images/dishes/lava-cake.jpg' },
  { id: 'classic-tiramisu', name: 'Classic Tiramisu', category: 'desserts', price: 11,
    description: 'Layers of espresso-soaked ladyfingers and mascarpone cream, dusted with cocoa.',
    image: '/images/dishes/tiramisu.jpg' },
  { id: 'new-york-cheesecake', name: 'New York Cheesecake', category: 'desserts', price: 10,
    description: 'Creamy cheesecake with a buttery graham cracker crust and berry compote.',
    image: '/images/dishes/cheesecake.jpg' },
  { id: 'creme-brulee', name: 'Crème Brûlée', category: 'desserts', price: 10,
    description: 'Silky vanilla custard with a caramelized sugar crust.',
    image: '/images/dishes/creme-brulee.jpg' },

  { id: 'signature-cocktail', name: 'Signature Cocktail', category: 'drinks', price: 14,
    description: 'A refreshing blend of premium spirits, fresh fruits, and herbs.',
    image: '/images/dishes/cocktail.jpg' },
  { id: 'red-wine', name: 'Red Wine', category: 'drinks', price: 9, priceFrom: true,
    description: 'A selection of our finest red wines.',
    image: '/images/dishes/red-wine.jpg' },
  { id: 'white-wine', name: 'White Wine', category: 'drinks', price: 9, priceFrom: true,
    description: 'A selection of our finest white wines.',
    image: '/images/dishes/white-wine.jpg' },
  { id: 'sparkling-water', name: 'Sparkling Water', category: 'drinks', price: 6,
    description: 'Premium sparkling water.',
    image: '/images/dishes/sparkling-water.jpg' },
];

export function dishesByCategory(category: Category): Dish[] {
  return MENU.filter((d) => d.category === category);
}

export function dishById(id: string): Dish | undefined {
  return MENU.find((d) => d.id === id);
}

export function formatPrice(dish: Dish): string {
  const amount = `$${dish.price.toFixed(2)}`;
  return dish.priceFrom ? `From ${amount}` : amount;
}

/** Home "Chef's Special Selection" — 4 cards, per docs/references/home.png. */
export const FEATURED_IDS = [
  'grilled-ribeye-steak', 'norwegian-salmon', 'truffle-pasta', 'chocolate-lava-cake',
] as const;

/**
 * Home "A World of Flavors" preview — 5 cards.
 * Reference lists Seafood Risotto, which has no canonical menu entry, and three
 * dishes at prices that conflict with the Menu page. Per spec 3.2 this is the
 * canonical five: same Starter/Main/Dessert/Drink spread as the reference, no
 * overlap with FEATURED_IDS above. Wild Mushroom Soup fills the risotto slot.
 */
export const PREVIEW_IDS = [
  'burrata-caprese', 'lamb-chops', 'wild-mushroom-soup', 'classic-tiramisu', 'signature-cocktail',
] as const;
```

- [ ] **Step 5: Implement `lib/data/stats.ts` and `lib/data/testimonials.ts`**

```ts
// lib/data/stats.ts
export const STATS = [
  { icon: 'chef-hat', value: '12+',  label: 'Years of Excellence' },
  { icon: 'dish',     value: '150+', label: 'Signature Dishes' },
  { icon: 'users',    value: '25K+', label: 'Happy Customers' },
  { icon: 'trophy',   value: '15+',  label: 'Awards Won' },
] as const;
```

```ts
// lib/data/testimonials.ts
export const TESTIMONIALS = [
  {
    quote:
      "From the moment we walked in, everything was perfect. The food, the ambiance, the service - truly an exceptional experience. We'll be back for sure!",
    name: 'Sophia Martinez',
    stars: 5,
    avatar: '/images/scenes/avatar-sophia.jpg',
  },
] as const;
```

The reference shows three carousel dots but only one legible testimonial. Two more in the same voice are authored during Task 8 when the carousel is built; log as a deviation then.

- [ ] **Step 6: Run and verify they pass**

```bash
npx vitest run
```
Expected: PASS, all suites.

- [ ] **Step 7: Start PROGRESS.md with its deviation log**

`PROGRESS.md`:
```markdown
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

## Open questions

1. Footer blurb — 3–3 split across references, resolved on weak reasoning. Flip on request.
2. Home preview substitution — Wild Mushroom Soup for Seafood Risotto is my judgment.
3. Contact phone hours ("Mon – Sun: 10AM – 10PM") match neither hours set on their own page. Kept literal as call availability.
```

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "Add canonical data layer

The six references disagree on shared content, so tests lock each
resolution: Mon-Thu hours, Pinterest over TikTok, ribeye at \$36, no
seafood risotto. A later edit reintroducing a conflict fails the suite.

Deviations recorded in PROGRESS.md.

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 3: Style probe — GATE

**Files:**
- Create: `public/images/dishes/ribeye.jpg`, `public/images/scenes/interior-dining.jpg`, `public/images/scenes/hero-steak.jpg`

**Interfaces:**
- Consumes: nothing
- Produces: three approved images + a locked art-direction prompt fragment reused by Task 10.

**Budget: 6 credits of 66.** Stop and report if a probe costs more than 2 credits.

- [ ] **Step 1: Establish the shared art-direction fragment**

Every image prompt appends this verbatim. It is what makes 28 images read as one shoot.

```
STYLE: moody warm-toned fine-dining editorial photography, near-black
background, dramatic low-key side lighting, warm gold highlights,
shallow depth of field, subtle steam or candle bokeh, matte film grain,
no text, no watermark, no people unless specified.
```

- [ ] **Step 2: Generate the three probes**

One dish, one interior, one hero — deliberately the three hardest looks, and all three are assets the site needs anyway, so approval means zero waste.

```
1. dish     — "Grilled ribeye steak on a dark ceramic plate, garlic butter,
               roasted vegetables, smashed potatoes, overhead three-quarter
               view" + STYLE. aspect_ratio 4:3
2. interior — "Wide interior of an upscale bistro dining room, warm pendant
               lights, leather banquettes, set tables, plants, evening"
               + STYLE. aspect_ratio 16:9
3. hero     — "Seared ribeye steak with rosemary sprig, glass of red wine
               softly out of focus behind, cinematic full-bleed banner"
               + STYLE. aspect_ratio 16:9
```

Use `mcp__higgsfield__generate_image`, model `nano_banana_pro`, `resolution: "2k"` (verified same 2-credit cost as 1k).

- [ ] **Step 3: Compare against the references**

Open `docs/references/home.png` and `docs/references/about.png` beside the probes. Check: is the black deep enough? Is the gold warm, not yellow? Is the light directional? Does the dish read appetizing at thumbnail size?

- [ ] **Step 4: GATE — present to the user and STOP**

Show all three. State credits spent (6) and remaining (60). Ask for approval.

**Do not proceed to Task 4 without explicit approval.** If rejected, the remaining budget cannot fund a full second direction plus 25 images — say so plainly and ask whether to top up or narrow scope. Do not silently regenerate.

- [ ] **Step 5: On approval, commit**

```bash
git add public/images
git commit -m "Add approved style probe imagery

Three assets locking the art direction before the remaining ~60 credits
are committed. Chosen so approval wastes nothing: all three ship.

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 4: Theme toggle with no flash

**Files:**
- Create: `lib/theme.ts`, `components/layout/ThemeScript.tsx`, `components/layout/ThemeToggle.tsx`
- Modify: `app/layout.tsx`
- Test: `tests/e2e/theme.spec.ts`

**Interfaces:**
- Consumes: tokens from Task 1
- Produces: `Theme = 'dark'|'light'`, `THEME_KEY = 'aurora-theme'`, `<ThemeScript />`, `<ThemeToggle />`

- [ ] **Step 1: Implement `lib/theme.ts`**

```ts
export type Theme = 'dark' | 'light';
export const THEME_KEY = 'aurora-theme';
export const DEFAULT_THEME: Theme = 'dark';

export function isTheme(v: unknown): v is Theme {
  return v === 'dark' || v === 'light';
}
```

- [ ] **Step 2: Implement the pre-hydration script**

Runs before first paint, so a light-mode visitor never sees a dark flash.

`components/layout/ThemeScript.tsx`:
```tsx
import { THEME_KEY, DEFAULT_THEME } from '@/lib/theme';

const script = `
(function() {
  try {
    var t = localStorage.getItem('${THEME_KEY}');
    if (t !== 'dark' && t !== 'light') {
      t = window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light' : '${DEFAULT_THEME}';
    }
    document.documentElement.setAttribute('data-theme', t);
  } catch (e) {}
})();
`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
```

Add `<ThemeScript />` inside `<head>` in `app/layout.tsx`.

- [ ] **Step 3: Implement the toggle**

`components/layout/ThemeToggle.tsx`:
```tsx
'use client';

import { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { THEME_KEY, DEFAULT_THEME, isTheme, type Theme } from '@/lib/theme';

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const attr = document.documentElement.getAttribute('data-theme');
    if (isTheme(attr)) setTheme(attr);
    setMounted(true);
  }, []);

  function toggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem(THEME_KEY, next); } catch {}
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={mounted ? `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme` : 'Switch theme'}
      className="flex items-center gap-1.5 rounded-full border border-hairline px-3 py-1.5
                 text-muted transition-colors hover:text-accent
                 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Sun className={`h-4 w-4 ${mounted && theme === 'light' ? 'text-accent' : ''}`} aria-hidden />
      <Moon className={`h-4 w-4 ${mounted && theme === 'dark' ? 'text-accent' : ''}`} aria-hidden />
    </button>
  );
}
```

```bash
npm install lucide-react
```

- [ ] **Step 4: Write the e2e test**

```bash
npm install -D @playwright/test && npx playwright install chromium
```

`tests/e2e/theme.spec.ts`:
```ts
import { test, expect } from '@playwright/test';

test('theme persists across reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /switch to light theme/i }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('no dark flash for a light-mode visitor', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('aurora-theme', 'light'));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
```

`playwright.config.ts`:
```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL: 'http://localhost:3000' },
  webServer: { command: 'npm run dev', url: 'http://localhost:3000', reuseExistingServer: true },
});
```

- [ ] **Step 5: Run and verify**

```bash
npx playwright test
```
Expected: 2 passed.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Add theme toggle with pre-hydration script

The inline script sets data-theme before first paint, so a light-mode
visitor never sees a dark flash. Falls back to prefers-color-scheme.

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 5: UI primitives

**Files:**
- Create: `components/ui/Button.tsx`, `Eyebrow.tsx`, `SectionHeading.tsx`, `StatBlock.tsx`, `Reveal.tsx`

**Interfaces:**
- Consumes: tokens (Task 1), `STATS` (Task 2)
- Produces:
  - `<Button variant="primary"|"secondary" href?: string arrow?: boolean>`
  - `<Eyebrow dashes="both"|"left"|"right"|"none">`
  - `<SectionHeading eyebrow={string} primary={string} accent={string} align="center"|"left" />` — renders `primary` then `accent` italic gold on its own line
  - `<StatBlock icon value label />`
  - `<Reveal delay?: number>` — fade + 16px slide-up on scroll into view, once

- [ ] **Step 1: Implement `Reveal`**

```tsx
'use client';

import { motion, useReducedMotion } from 'framer-motion';

export function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
```

`useReducedMotion` returning early means reduced-motion users get content with no transform at all, not a fast one.

- [ ] **Step 2: Implement `Button`**

```tsx
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

type Props = {
  variant?: 'primary' | 'secondary';
  href?: string;
  arrow?: boolean;
  children: React.ReactNode;
  type?: 'button' | 'submit';
  className?: string;
};

const base =
  'group inline-flex items-center justify-center gap-2.5 rounded-md px-6 py-3 ' +
  'text-xs font-medium uppercase tracking-[0.15em] transition-all duration-300 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

const variants = {
  primary: 'bg-accent-fill text-[#0F0F0F] hover:brightness-110',
  secondary: 'border border-accent-fill text-accent hover:bg-accent-fill/10',
};

export function Button({ variant = 'primary', href, arrow = true, children, type = 'button', className = '' }: Props) {
  const cls = `${base} ${variants[variant]} ${className}`;
  const inner = (
    <>
      {children}
      {arrow && <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />}
    </>
  );
  return href ? <Link href={href} className={cls}>{inner}</Link> : <button type={type} className={cls}>{inner}</button>;
}
```

`primary` hardcodes `#0F0F0F` text because `--accent-fill` is identical in both themes — dark-on-gold is correct in light mode too. Task 1's test asserts this clears AA.

- [ ] **Step 3: Implement `Eyebrow` and `SectionHeading`**

```tsx
// components/ui/Eyebrow.tsx
export function Eyebrow({ children, dashes = 'both' }: { children: React.ReactNode; dashes?: 'both' | 'left' | 'right' | 'none' }) {
  const dash = <span className="h-px w-6 bg-accent" aria-hidden />;
  return (
    <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-accent">
      {(dashes === 'both' || dashes === 'left') && dash}
      {children}
      {(dashes === 'both' || dashes === 'right') && dash}
    </p>
  );
}
```

```tsx
// components/ui/SectionHeading.tsx
import { Eyebrow } from './Eyebrow';

type Props = { eyebrow?: string; primary: string; accent?: string; align?: 'center' | 'left'; className?: string };

export function SectionHeading({ eyebrow, primary, accent, align = 'center', className = '' }: Props) {
  return (
    <div className={`flex flex-col gap-4 ${align === 'center' ? 'items-center text-center' : 'items-start text-left'} ${className}`}>
      {eyebrow && <Eyebrow dashes={align === 'center' ? 'both' : 'right'}>{eyebrow}</Eyebrow>}
      <h2 className="font-[family-name:var(--font-playfair)] text-4xl leading-[1.15] md:text-5xl">
        <span className="text-primary">{primary}</span>
        {accent && <><br /><span className="italic text-accent">{accent}</span></>}
      </h2>
    </div>
  );
}
```

- [ ] **Step 4: Implement `StatBlock`**

```tsx
import { ChefHat, UtensilsCrossed, Users, Trophy, Leaf } from 'lucide-react';

const ICONS = { 'chef-hat': ChefHat, dish: UtensilsCrossed, users: Users, trophy: Trophy, leaf: Leaf } as const;

export function StatBlock({ icon, value, label }: { icon: keyof typeof ICONS; value: string; label: string }) {
  const Icon = ICONS[icon];
  return (
    <div className="flex items-center gap-4">
      <Icon className="h-8 w-8 shrink-0 text-accent" strokeWidth={1.25} aria-hidden />
      <div>
        <p className="font-[family-name:var(--font-playfair)] text-2xl text-primary">{value}</p>
        <p className="text-xs text-muted">{label}</p>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Verify on the swatch page**

Render one of each in `app/page.tsx`. Check in both themes: gold outline button readable on ivory, primary button text dark-on-gold, eyebrow dashes aligned to cap height.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Add UI primitives

Reveal returns children untouched under prefers-reduced-motion rather
than animating fast, so motion-sensitive users get no transform at all.

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 6: Navbar and Footer

**Files:**
- Create: `components/layout/Navbar.tsx`, `MobileDrawer.tsx`, `Footer.tsx`, `components/ui/Wordmark.tsx`
- Modify: `app/layout.tsx`
- Test: `tests/e2e/nav.spec.ts`

**Interfaces:**
- Consumes: `SITE` (Task 2), `ThemeToggle` (Task 4), `Button` (Task 5)
- Produces: `<Navbar />`, `<Footer />`, `<Wordmark size="sm"|"lg" />`. **Neither takes content props.**

- [ ] **Step 1: Implement `Wordmark`**

"AURORA" in letter-spaced Playfair over a hairline rule flanking "BISTRO", per every reference header.

```tsx
export function Wordmark({ size = 'sm' }: { size?: 'sm' | 'lg' }) {
  const big = size === 'lg';
  return (
    <span className="inline-flex flex-col items-center leading-none">
      <span className={`font-[family-name:var(--font-playfair)] tracking-[0.3em] text-primary ${big ? 'text-3xl' : 'text-xl'}`}>
        AURORA
      </span>
      <span className="mt-1 flex w-full items-center gap-2">
        <span className="h-px flex-1 bg-accent/60" aria-hidden />
        <span className={`tracking-[0.35em] text-accent ${big ? 'text-[11px]' : 'text-[9px]'}`}>BISTRO</span>
        <span className="h-px flex-1 bg-accent/60" aria-hidden />
      </span>
    </span>
  );
}
```

- [ ] **Step 2: Implement `Navbar`**

Requirements from the references: sticky; wordmark left; centered links; **gold underline on the active link** (`usePathname`); underline-sweep on hover; `ThemeToggle` + bordered "BOOK A TABLE" right; hamburger below `md`.

```tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu } from 'lucide-react';
import { SITE } from '@/lib/data/site';
import { Wordmark } from '@/components/ui/Wordmark';
import { ThemeToggle } from './ThemeToggle';
import { MobileDrawer } from './MobileDrawer';

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 mx-auto mt-4 max-w-[1200px] rounded-card border border-hairline
                       bg-surface/85 px-6 backdrop-blur-md">
      <nav aria-label="Main" className="flex h-16 items-center justify-between gap-6">
        <Link href="/" aria-label="Aurora Bistro home"><Wordmark /></Link>

        <ul className="hidden items-center gap-8 md:flex">
          {SITE.quickLinks.map((l) => {
            const active = pathname === l.href;
            return (
              <li key={l.href}>
                <Link href={l.href} aria-current={active ? 'page' : undefined}
                  className={`group relative py-1 text-sm transition-colors
                    ${active ? 'text-accent' : 'text-muted hover:text-primary'}`}>
                  {l.label}
                  <span className={`absolute -bottom-0.5 left-0 h-px bg-accent transition-all duration-300
                    ${active ? 'w-full' : 'w-0 group-hover:w-full'}`} aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link href="/reservations"
            className="hidden rounded-md border border-accent-fill px-5 py-2.5 text-[11px] font-medium
                       uppercase tracking-[0.15em] text-accent transition-colors hover:bg-accent-fill/10
                       focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:inline-flex">
            Book a Table
          </Link>
          <button type="button" onClick={() => setOpen(true)} aria-label="Open menu"
            className="text-primary md:hidden">
            <Menu className="h-6 w-6" aria-hidden />
          </button>
        </div>
      </nav>
      <MobileDrawer open={open} onClose={() => setOpen(false)} />
    </header>
  );
}
```

Nav links come from `SITE.quickLinks` — the same array the footer uses. One list, two renderers.

- [ ] **Step 3: Implement `MobileDrawer`**

Requirements: focus trap, Esc closes, `aria-modal`, body scroll lock, closes on route change.

```tsx
'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { SITE } from '@/lib/data/site';

export function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => { onClose(); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.querySelector<HTMLElement>('a, button')?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab' || !ref.current) return;
      const items = ref.current.querySelectorAll<HTMLElement>('a, button');
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Menu" ref={ref}
         className="fixed inset-0 z-50 bg-bg/95 backdrop-blur-sm md:hidden">
      <div className="flex justify-end p-6">
        <button type="button" onClick={onClose} aria-label="Close menu" className="text-primary">
          <X className="h-6 w-6" aria-hidden />
        </button>
      </div>
      <ul className="flex flex-col items-center gap-8 pt-10">
        {SITE.quickLinks.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="font-[family-name:var(--font-playfair)] text-3xl text-primary">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

- [ ] **Step 4: Implement `Footer`**

Five columns per the references: brand+blurb+socials · Quick Links · Opening Hours · Contact Info · Newsletter. Then a copyright bar with Privacy/Terms. **Every value reads from `SITE`. No props.** Collapses to one column below `md`, two at `md`, five at `lg`.

Newsletter: email input + gold arrow button, `type="email"`, `required`, `aria-label="Email address"`. Non-functional per spec — on submit, swap to a gold confirmation line.

Socials render from `SITE.socials` via a `lucide-react` icon map: Facebook, Instagram, Twitter, and — since lucide has no Pinterest glyph — an inline SVG in `components/ui/PinterestIcon.tsx`. Each is a link with `aria-label={name}`.

- [ ] **Step 5: Mount both in the root layout**

```tsx
<body className="...">
  <Navbar />
  <main id="main">{children}</main>
  <Footer />
</body>
```

Add a skip link as the first child of `<body>`:
```tsx
<a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60]
                           focus:rounded-md focus:bg-accent-fill focus:px-4 focus:py-2 focus:text-[#0F0F0F]">
  Skip to content
</a>
```

- [ ] **Step 6: Write the nav e2e test**

`tests/e2e/nav.spec.ts`:
```ts
import { test, expect } from '@playwright/test';

test('active link is marked on every page', async ({ page }) => {
  for (const [path, label] of [['/menu', 'Menu'], ['/about', 'About'], ['/contact', 'Contact']] as const) {
    await page.goto(path);
    await expect(page.getByRole('link', { name: label, exact: true })).toHaveAttribute('aria-current', 'page');
  }
});

test('mobile drawer traps focus and closes on Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: /open menu/i }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('footer renders canonical hours on every page', async ({ page }) => {
  for (const path of ['/', '/menu', '/about', '/gallery', '/reservations', '/contact']) {
    await page.goto(path);
    await expect(page.getByRole('contentinfo')).toContainText('Monday - Thursday');
    await expect(page.getByRole('contentinfo')).not.toContainText('Monday - Friday');
  }
});
```

That last test is the canonicalization guarantee, asserted at the DOM level.

- [ ] **Step 7: Run and verify**

Create placeholder `page.tsx` for each of the six routes first (an `<h1>` each) so navigation resolves.

```bash
npx playwright test tests/e2e/nav.spec.ts
```
Expected: 3 passed.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "Add Navbar and Footer

Both read lib/data/site.ts directly and take no content props, so the
footer cannot drift between pages. An e2e test asserts canonical hours
render on all six routes.

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 7: DishCard and favorites

**Files:**
- Create: `lib/favorites.ts`, `components/ui/FavoriteHeart.tsx`, `components/ui/DishCard.tsx`
- Test: `tests/unit/favorites.test.ts`

**Interfaces:**
- Consumes: `Dish`, `formatPrice` (Task 2)
- Produces: `useFavorites(): { favorites: readonly string[]; isFavorite(id): boolean; toggle(id): void }`, `<FavoriteHeart dishId />`, `<DishCard dish variant="card"|"row" />`
- **Amended after Task 7 review.** The original interface carried a `ready: boolean`. It is gone: it rode on the same post-commit snapshot re-check that the favorites store itself uses, so it could never be more reliable than that mechanism, while forcing one guaranteed extra re-render per mounted heart. Task 9 must not expect it.

- [ ] **Step 1: Write the failing favorites test**

`tests/unit/favorites.test.ts`:
```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useFavorites, FAVORITES_KEY } from '@/lib/favorites';

describe('useFavorites', () => {
  beforeEach(() => localStorage.clear());

  it('starts empty', () => {
    const { result } = renderHook(() => useFavorites());
    expect(result.current.favorites).toEqual([]);
  });

  it('toggles a dish on and off', () => {
    const { result } = renderHook(() => useFavorites());
    act(() => result.current.toggle('truffle-pasta'));
    expect(result.current.isFavorite('truffle-pasta')).toBe(true);
    act(() => result.current.toggle('truffle-pasta'));
    expect(result.current.isFavorite('truffle-pasta')).toBe(false);
  });

  it('persists to localStorage', () => {
    const { result } = renderHook(() => useFavorites());
    act(() => result.current.toggle('lamb-chops'));
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY)!)).toEqual(['lamb-chops']);
  });

  it('rehydrates from localStorage', () => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(['ribeye']));
    const { result } = renderHook(() => useFavorites());
    expect(result.current.isFavorite('ribeye')).toBe(true);
  });

  it('survives corrupt localStorage without throwing', () => {
    localStorage.setItem(FAVORITES_KEY, 'not json{{');
    const { result } = renderHook(() => useFavorites());
    expect(result.current.favorites).toEqual([]);
  });

  it('ignores a non-array payload', () => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify({ nope: true }));
    const { result } = renderHook(() => useFavorites());
    expect(result.current.favorites).toEqual([]);
  });
});
```

- [ ] **Step 2: Run and watch it fail**

```bash
npx vitest run tests/unit/favorites.test.ts
```
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `lib/favorites.ts`**

```ts
'use client';

import { useCallback, useEffect, useState } from 'react';

export const FAVORITES_KEY = 'aurora-favorites';

function read(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setFavorites(read());
    setReady(true);
  }, []);

  const toggle = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  return { favorites, isFavorite, toggle, ready };
}
```

**Superseded at Task 7 review.** The brief's `useState`+`useEffect` version does not pass this repo's `eslint .` (`react-hooks/set-state-in-effect` — verified empirically, the rule itself recommends `useSyncExternalStore` for an external mutable source like localStorage). The shipped store uses `useSyncExternalStore` with a `getServerSnapshot` returning a frozen `EMPTY`, which is what keeps hearts unfilled through hydration; no `ready` flag is needed on top of it. Reading localStorage during render remains forbidden — that is the Reveal.tsx bug class.

- [ ] **Step 4: Run and verify it passes**

```bash
npx vitest run tests/unit/favorites.test.ts
```
Expected: PASS, 6 tests.

- [ ] **Step 5: Implement `FavoriteHeart`**

```tsx
'use client';

import { Heart } from 'lucide-react';
import { useFavorites } from '@/lib/favorites';

export function FavoriteHeart({ dishId, dishName }: { dishId: string; dishName: string }) {
  const { isFavorite, toggle, ready } = useFavorites();
  const on = ready && isFavorite(dishId);

  return (
    <button
      type="button"
      onClick={() => toggle(dishId)}
      aria-pressed={on}
      aria-label={`${on ? 'Remove' : 'Add'} ${dishName} ${on ? 'from' : 'to'} favorites`}
      className="rounded-full border border-hairline bg-bg/60 p-2 backdrop-blur-sm transition-colors
                 hover:border-accent-fill focus-visible:outline-2 focus-visible:outline-offset-2
                 focus-visible:outline-accent"
    >
      <Heart className={`h-4 w-4 transition-all ${on ? 'fill-accent-fill text-accent-fill' : 'text-muted'}`} aria-hidden />
    </button>
  );
}
```

- [ ] **Step 6: Implement `DishCard`**

`variant="card"` (Home grids): image top with `POPULAR` pill overlaid top-left and heart top-right, then name, description, gold price.
`variant="row"` (Menu list): thumbnail left, text right, heart far right, badge inline after the name.

Both: `next/image` with `sizes`, `alt={dish.name}`, gold price via `formatPrice`, signature dishes get a small leaf glyph after the name, hover lifts `-translate-y-1` and warms the border to `border-accent-fill/40`.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "Add DishCard and localStorage favorites

The hook exposes `ready` so hearts render unfilled server-side and fill
after hydration, avoiding a mismatch. Corrupt or non-array payloads
degrade to empty rather than throwing.

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 8: Home page

**Files:**
- Create: `components/home/*.tsx` (Hero, StatsBar, FeaturedDishes, StorySection, MenuPreview, ChefSpotlight, Testimonials, CtaBanner)
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: everything from Tasks 1–7
- Produces: the composed Home route

**Reference:** `docs/references/home.png`. Match layout, spacing, copy, and hierarchy. Eight sections, in order.

- [ ] **Step 1: Hero**

Full-bleed `hero-steak.jpg` (Task 3), dark left-to-right scrim so text clears AA over photography. Eyebrow "WELCOME TO AURORA BISTRO". `h1`: "A Dining Experience" / *"You'll Never Forget"* (italic gold). Paragraph: "Where every dish is a masterpiece crafted with passion, premium ingredients, and unforgettable flavors." Then `<Button variant="primary" href="/reservations">Reserve a Table</Button>` and a ghost play button "WATCH OUR STORY".

The scrim is load-bearing: white text on an unscrimmed photo fails AA in patches. Use `bg-gradient-to-r from-bg via-bg/80 to-transparent`.

`h1` uses the same primary/italic-accent pattern as `SectionHeading` but must be an `h1`, so write it inline rather than reusing that component.

- [ ] **Step 2: StatsBar**

Bordered strip overlapping the hero's lower edge, `bg-surface/90 backdrop-blur`, four `StatBlock`s from `STATS`, hairline dividers between. Wraps 2×2 below `md`.

- [ ] **Step 3: FeaturedDishes**

`SectionHeading` eyebrow "FEATURED DISHES", primary "Chef's Special Selection" (no accent line — reference shows one line). Four `DishCard variant="card"` from `FEATURED_IDS`. `<Button variant="secondary" href="/menu">View Full Menu</Button>` centered below. Grid: 4 cols `lg`, 2 `sm`, 1 base.

- [ ] **Step 4: StorySection**

Three columns: interior image with play overlay (`interior-dining.jpg`) · story copy · icon list. Eyebrow "OUR STORY", heading "A Passion for Flavor" / *"A Love for People"*. Body from the reference. `DISCOVER OUR STORY` secondary button. Icon list: Fresh Ingredients / Expert Chefs / Made with Love, each gold icon + gold label + muted line, separated by a left hairline.

- [ ] **Step 5: MenuPreview**

Eyebrow "OUR MENU", heading "A World of Flavors". Pill filter tabs All/Starters/Mains/Desserts/Drinks — active pill is gold fill with dark text. Five `DishCard variant="card"` from `PREVIEW_IDS`, filtered client-side with a `framer-motion` `AnimatePresence` layout transition. `EXPLORE FULL MENU` button.

**Note:** `PREVIEW_IDS` deviates from the reference (spec §3.2). Already logged.

- [ ] **Step 6: ChefSpotlight + Testimonials**

Split row. Left: eyebrow "MEET OUR CHEF", "Chef Alessandro Rossi", *"Executive Chef"* italic gold, bio, script signature. Center: chef portrait. Right: eyebrow "WHAT OUR GUESTS SAY", "Unforgettable Moments", testimonial quote, avatar, five gold stars, prev/next buttons and three dots.

The reference shows three dots but one legible testimonial. Author two more in the same voice, add to `lib/data/testimonials.ts`, and **log as a deviation**. Carousel: `aria-live="polite"`, arrows labeled "Previous testimonial" / "Next testimonial", dots as `role="tablist"`.

- [ ] **Step 7: CtaBanner**

Full-width blurred food photo, heavy scrim. "Ready for an Unforgettable Experience?" + "Book your table now and let us create a memorable dining experience for you." + `RESERVE YOUR TABLE` primary button right-aligned.

- [ ] **Step 8: Compose and run the taste pass**

`app/page.tsx` composes all eight in order, each wrapped in `<Reveal>` with a small stagger.

**Taste/design-QA pass — required before this task is reportable as done.** Against `docs/references/home.png`, **in both themes**:
- Spacing rhythm — section padding consistent, no arbitrary one-offs
- Type scale — heading sizes land on the scale, italic gold line reads as a pair with its primary line
- Contrast — every text-over-photo region clears AA; scrims doing their job
- Hover/focus — every interactive element has a visible focus ring; card lift is subtle
- Motion — reveals feel calm, not springy; nothing janks on scroll
- Responsive — 390 / 768 / 1440

- [ ] **Step 9: Update PROGRESS.md and commit**

Mark Home done, append the testimonial deviation.

```bash
git add -A
git commit -m "Add Home page

Hero scrim is load-bearing: white text on unscrimmed photography fails
AA in patches.

Reference shows three carousel dots but one legible testimonial; two
more authored in voice and logged as a deviation.

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

- [ ] **Step 10: CHECK IN with the user before Task 9**

---

## Task 9: Menu page

**Files:**
- Create: `components/menu/MenuHero.tsx`, `CategoryTabs.tsx`, `CategorySection.tsx`
- Modify: `app/menu/page.tsx`
- Test: `tests/e2e/favorites.spec.ts`

**Reference:** `docs/references/menu.png`.

- [ ] **Step 1: MenuHero**

Eyebrow "OUR MENU", `h1` "A Symphony" / *"of Flavors"*. Subcopy: "Every dish is a masterpiece, crafted with the finest ingredients and passion for exceptional taste." Three inline feature tags: Fresh Ingredients • Expertly Crafted • Perfectly Served (leaf glyph on the first, gold; bullets between). Large hero dish photo right.

- [ ] **Step 2: CategoryTabs**

Sticky below the navbar (`sticky top-20 z-40`), `bg-surface/90 backdrop-blur`, hairline border. Four tabs with icons: Starters / Main Courses / Desserts / Drinks. Active tab underlined gold.

Implement as `role="tablist"` with arrow-key roving focus. Tabs **scroll** to their section rather than filter it — the reference renders all four categories stacked. Use `aria-selected` driven by an `IntersectionObserver` on the sections, so scrolling updates the active tab. Horizontally scrollable below `sm`.

- [ ] **Step 3: CategorySection**

Per category: small centered Playfair heading (uppercase, letter-spaced) + gold divider glyph, then a 2-col grid of `DishCard variant="row"`. Single column below `md`.

- [ ] **Step 4: Bottom CTA strip + compose**

Calendar glyph + "Ready to dine with us?" + "Reserve your table and enjoy an unforgettable experience." + `BOOK A TABLE` primary button right.

- [ ] **Step 5: Write the favorites e2e test**

`tests/e2e/favorites.spec.ts`:
```ts
import { test, expect } from '@playwright/test';

test('favorite persists across reload', async ({ page }) => {
  await page.goto('/menu');
  const heart = page.getByRole('button', { name: /add truffle pasta to favorites/i });
  await heart.click();
  await expect(page.getByRole('button', { name: /remove truffle pasta from favorites/i })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: /remove truffle pasta from favorites/i })).toBeVisible();
});

test('menu is keyboard navigable', async ({ page }) => {
  await page.goto('/menu');
  await page.getByRole('tab', { name: /starters/i }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: /main courses/i })).toBeFocused();
});
```

- [ ] **Step 6: Run, taste pass, commit, CHECK IN**

```bash
npx playwright test tests/e2e/favorites.spec.ts
```
Expected: 2 passed. Then the full taste pass in both themes against the reference.

---

## Task 10: Remaining imagery

**Files:**
- Create: `public/images/dishes/*.jpg` (15 more), `public/images/scenes/*.jpg` (~10 more)

**Budget: ~50 credits.** Report spend after every batch. **If the remaining balance drops below 10, stop and tell the user.**

- [ ] **Step 1: Generate the 15 remaining dishes**

Every prompt appends the Task 3 STYLE fragment verbatim. `aspect_ratio 4:3`, `resolution 2k`. Filenames must match the `image` fields in `lib/data/menu.ts` exactly.

Ribeye already exists from Task 3.

- [ ] **Step 2: Generate the scenes**

`hero-menu-steak` (16:9) · `storefront-night` (4:3) · `plating-closeup` (1:1) · `chef-portrait` (3:4) · `table-setting` (16:9) · `branded-table` (4:3) · `events-plate` (4:3) · `bar` (4:3) · `interior-palms` (4:3) · `event-table` (4:3) · `avatar-sophia` (1:1).

Reuse per spec §7.2: Contact's events plate **is** Reservations' events plate — one file, referenced twice. Contact's "Visit Us" thumbnail reuses `interior-dining.jpg`. Chef portrait is shared by Home and About.

- [ ] **Step 3: Verify every path resolves**

```bash
npx tsx -e "
import { MENU } from './lib/data/menu';
import { existsSync } from 'node:fs';
const missing = MENU.filter(d => !existsSync('public' + d.image));
if (missing.length) { console.error('MISSING:', missing.map(d => d.image)); process.exit(1); }
console.log('all', MENU.length, 'dish images present');
"
```
Expected: `all 16 dish images present`.

- [ ] **Step 4: Report spend and commit**

State credits used and remaining in `PROGRESS.md`.

---

## Task 11: About page

**Files:** Create `components/about/*.tsx`; modify `app/about/page.tsx`. **Reference:** `docs/references/about.png`.

- [ ] **Step 1: AboutHero** — eyebrow "OUR STORY", `h1` "More Than a Restaurant," / *"It's an Experience."*, body copy, `DISCOVER OUR JOURNEY` secondary button, large interior photo right. Faint gold botanical line-art bleeding off the left edge.
- [ ] **Step 2: PassionSection** — layered image pair (storefront, with plating close-up overlapping its lower-right, offset ~30%), copy right, then the four `StatBlock`s inline. **The About stats use a leaf glyph for "Years of Excellence" where Home uses a chef hat** — reference shows both; keep each page literal and log it.
- [ ] **Step 3: ChefBio** — three columns: bio left (eyebrow, name, italic gold "Executive Chef", body, script signature) · portrait center · pull-quote right in a bordered box with a large gold quote glyph.
- [ ] **Step 4: ValuesGrid** — eyebrow "OUR VALUES", "What Drives Us", four columns (Quality Ingredients, Made with Love, Warm Hospitality, Sustainability) with gold icons and vertical hairline dividers. Stacks 2×2 below `md`, dividers off.
- [ ] **Step 5: AwardsAmbiance** — split by a vertical hairline. Left: "Recognized for Excellence", three laurel badges (2023 Best Fine Dining Restaurant / Food & Wine Awards · 2022 Chef of the Year / Culinary Excellence · 2021 Best Ambiance Design / Hospitality Awards), `VIEW ALL AWARDS`. Right: "Designed for Memorable Moments", three-photo strip, `EXPLORE GALLERY`.
- [ ] **Step 6: Taste pass, commit, CHECK IN**

---

## Task 12: Reservations page

**Files:** Create `components/reservations/*.tsx`, `lib/validation.ts`, `components/ui/Field.tsx`; modify `app/reservations/page.tsx`. Test: `tests/unit/validation.test.ts`. **Reference:** `docs/references/reservations.png`.

**Interfaces produced:** `validateReservation(v: ReservationValues): Record<string,string>` — returns field→message, empty when valid.

- [ ] **Step 1: Write the failing validation test**

```ts
import { describe, it, expect } from 'vitest';
import { validateReservation } from '@/lib/validation';

const valid = { name: 'Ada Lovelace', email: 'ada@example.com', phone: '+1 212 555 7890',
                guests: '2', date: '2026-08-01', time: '19:00', notes: '' };

describe('validateReservation', () => {
  it('accepts a valid booking', () => {
    expect(validateReservation(valid)).toEqual({});
  });

  it('requires a name', () => {
    expect(validateReservation({ ...valid, name: '  ' }).name).toBeTruthy();
  });

  it('rejects a malformed email', () => {
    expect(validateReservation({ ...valid, email: 'ada@' }).email).toBeTruthy();
  });

  it('rejects a past date', () => {
    expect(validateReservation({ ...valid, date: '2020-01-01' }).date).toBeTruthy();
  });

  it('treats notes as optional', () => {
    expect(validateReservation({ ...valid, notes: '' })).toEqual({});
  });

  it('requires guests', () => {
    expect(validateReservation({ ...valid, guests: '' }).guests).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run it, watch it fail, then implement `lib/validation.ts`** — pure, React-free, exporting `validateReservation` and `validateContact`.
- [ ] **Step 3: Build `Field`** — label, icon, input/select/textarea, error text. Errors wire `aria-invalid` and `aria-describedby`; the message is `role="alert"`. Focus moves to the first invalid field on failed submit.
- [ ] **Step 4: ReservationHero** — eyebrow "RESERVATIONS", `h1` "Reserve Your Table" / *"For an Unforgettable"* / *"Experience"* (lines 2–3 italic gold), subcopy, gold divider glyph, three icon features (Easy Booking / Flexible Hours / Special Experience), table-setting photo right.
- [ ] **Step 5: ReservationForm** — "BOOK A TABLE" eyebrow, "We Can't Wait to Welcome You". Fields per reference. `CONFIRM RESERVATION` primary submit, secure-info note below with a shield glyph. On valid submit: replace the form with a gold-bordered success panel (no backend). On invalid: inline errors, focus the first.
- [ ] **Step 6: InfoRail** — branded photo card (wordmark over a set table) · Opening Hours from `SITE.hours` · gold divider glyph · "Important Information" checklist (4 items with check glyphs).
- [ ] **Step 7: EventsBanner** — photo left, eyebrow "CELEBRATING SOMETHING SPECIAL?", "Make It Even More Memorable", copy, `CONTACT US FOR SPECIAL EVENTS` secondary button, clinking-glasses line art right.
- [ ] **Step 8: Run tests, taste pass, commit, CHECK IN**

---

## Task 13: Gallery page

**Files:** Create `components/gallery/*.tsx`, `components/ui/Lightbox.tsx`, `lib/data/gallery.ts`; modify `app/gallery/page.tsx`. Test: `tests/e2e/lightbox.spec.ts`. **Reference:** `docs/references/gallery.png`.

**Interfaces produced:** `GALLERY: Array<{src:string; alt:string; tag:'food'|'interior'|'drinks'|'events'; span?:'tall'}>`, `<Lightbox items index onClose onNext onPrev />`

- [ ] **Step 1: `lib/data/gallery.ts`** — 12 entries matching the reference's order and mix, reusing dish and scene files per spec §7.2. Every entry needs descriptive `alt` (not "gallery image 3").
- [ ] **Step 2: GalleryHero** — eyebrow "OUR GALLERY", `h1` "A Feast for the Eyes" / *"Moments Worth Savoring"*, gold divider glyph, subcopy, table hero photo right.
- [ ] **Step 3: GalleryFilter** — pills All/Food/Interior/Drinks/Events, each icon+label. Active = gold outline. `role="group"`, `aria-pressed` per pill.
- [ ] **Step 4: MasonryGrid** — 3-col CSS columns, `AnimatePresence` + `layout` on filter change. Each tile: `next/image`, hover shows a gold magnifier glyph and lifts. Click opens the lightbox. Tiles are `<button>`s, not divs — keyboard reachable. 2 cols `sm`, 1 base.
- [ ] **Step 5: Lightbox** — `role="dialog" aria-modal="true"`, focus trap, Esc closes, ←/→ navigate, focus returns to the invoking tile on close, backdrop click closes, body scroll locked. Caption from `alt`.
- [ ] **Step 6: Write the failing lightbox e2e test**

```ts
import { test, expect } from '@playwright/test';

test('lightbox opens, navigates by keyboard, and restores focus', async ({ page }) => {
  await page.goto('/gallery');
  const first = page.getByRole('button', { name: /view /i }).first();
  await first.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(first).toBeFocused();
});

test('filter narrows the grid', async ({ page }) => {
  await page.goto('/gallery');
  const all = await page.getByRole('button', { name: /view /i }).count();
  await page.getByRole('button', { name: /^drinks$/i }).click();
  await expect
    .poll(() => page.getByRole('button', { name: /view /i }).count())
    .toBeLessThan(all);
});
```

- [ ] **Step 7: InstagramStrip** — camera glyph in a gold ring, "Have a Special Moment to Share?", "Tag us on Instagram @aurorabistro or use #AuroraMoments for a chance to be featured on our gallery." (handle and hashtag gold), `FOLLOW US ON INSTAGRAM` secondary button with an Instagram glyph.
- [ ] **Step 8: Run tests, taste pass, commit, CHECK IN**

---

## Task 14: Contact page

**Files:** Create `components/contact/*.tsx`; modify `app/contact/page.tsx`. **Reference:** `docs/references/contact.png`.

- [ ] **Step 1: ContactHero** — eyebrow "CONTACT US", `h1` "We'd Love to" / *"Hear From You"*, gold divider glyph, subcopy, storefront-at-night photo right.
- [ ] **Step 2: InfoBar** — one `bg-surface` card, four columns with hairline dividers: Location (address + `Get Directions` gold link) · Phone (`SITE.phone` + `SITE.phoneHours`) · Email (`SITE.email` + "We reply within 24 hours") · Opening Hours (abbreviated from `SITE.hours`). Each with a gold glyph and gold uppercase label. Wraps 2×2 below `md`.

`SITE.phoneHours` is deliberately literal — see spec §3.3.

- [ ] **Step 3: ContactForm** — "Send Us a Message" + gold underline rule. Full Name, Email Address, Phone Number, Subject (select), Message (textarea). `SEND MESSAGE` primary submit full-width, secure-info note below. `validateContact` from Task 12. Success panel on valid submit.
- [ ] **Step 4: MapCard** — stylized map graphic, **not** an embed (spec §9). Hand-built SVG: dark base, hairline street grid rotated ~20° like the reference, muted green park blocks, neighborhood labels (CHELSEA, UNION DISTRICT, GRAMERCY PARK), and a large gold pin. Overlay a "Visit Us" card: thumbnail (reusing `interior-dining.jpg`), "Aurora Bistro", address from `SITE`, `Get Directions` gold link.

The map is decorative: `aria-hidden` on the SVG, with the real address in the adjacent card.

- [ ] **Step 5: Private events banner** — same component as Task 12's `EventsBanner`, different copy: eyebrow "PRIVATE EVENTS & SPECIAL OCCASIONS", "Planning Something Special?", "From intimate gatherings to grand celebrations, we'll help you create unforgettable memories.", `CONTACT OUR EVENTS TEAM`. Same photo file as Reservations.

Lift `EventsBanner` into `components/ui/` and prop the copy — this is layout reuse, not content canonicalization, so props are correct here.

- [ ] **Step 6: Taste pass, commit, CHECK IN**

---

## Task 15: Polish

**Files:** Any. **Test:** all.

- [ ] **Step 1: Cross-page consistency sweep** — with all six built, look for section padding drift, heading sizes off-scale, inconsistent card radii, button sizes varying. Fix by pulling values back to tokens.
- [ ] **Step 2: Full a11y audit**

```bash
npm install -D @axe-core/playwright
```

`tests/e2e/a11y.spec.ts`:
```ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const routes = ['/', '/menu', '/about', '/reservations', '/gallery', '/contact'];

for (const route of routes) {
  for (const theme of ['dark', 'light'] as const) {
    test(`${route} has no a11y violations (${theme})`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('aurora-theme', t), theme);
      await page.goto(route);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      expect(results.violations).toEqual([]);
    });
  }
}
```

12 tests. **Fix every violation.** Do not add exclusions to make them pass.

- [ ] **Step 3: Responsive sweep** — every page at 390 / 768 / 1024 / 1440. Nav collapses, stats wrap, splits stack, masonry reflows, forms full-width, no horizontal scroll anywhere.
- [ ] **Step 4: Heading hierarchy** — exactly one `h1` per page, no skipped levels.

```bash
npx playwright test tests/e2e/a11y.spec.ts
```

- [ ] **Step 5: Lighthouse** — `npm run build && npm start`, then Lighthouse on Home. Target: Performance ≥ 90, Accessibility 100, Best Practices ≥ 95. Record scores in `PROGRESS.md`. Investigate any CLS above 0.
- [ ] **Step 6: Final `PROGRESS.md`** — all phases done, complete deviation log, final credit spend, Lighthouse scores, open questions.
- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "Polish: a11y audit, responsive sweep, consistency pass

axe-core runs against all six routes in both themes; zero violations,
no exclusions.

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Self-Review

**Spec coverage** — walked every spec section against the tasks:

| Spec § | Requirement | Task |
|---|---|---|
| 3 | Canonical data + deviation log | 2 (locked by test), 6 (DOM-asserted) |
| 4.1 | Token theming, not `dark:` | 1 |
| 4.2/4.3 | Both palettes, gold split | 1 (test-gated) |
| 4.4 | Playfair/Poppins/script, next/font | 1, 11 (signature) |
| 4.5 | Radius, motion, reduced-motion | 1, 5 |
| 5 | 11 components | 4, 5, 6, 7, 13 |
| 6 | Six pages | 8, 9, 11, 12, 13, 14 |
| 7 | Imagery, probe gate, budget | 3, 10 |
| 8 | Semantic HTML, a11y, responsive, forms, favorites, filtering | 6, 7, 9, 12, 13, 15 |
| 9 | Out of scope | Honored — map is SVG (14), play buttons decorative (8), forms have no backend (12, 14) |
| 10 | Phase gates + check-ins | 3 (gate), 8/9/11/12/13/14 (check-ins) |

Gaps found and fixed: the script font for the chef signature was in the spec but had no task — folded into 11 and referenced in 8. `lib/data/gallery.ts` was in the file structure but had no task — added as Task 13 Step 1.

**Placeholder scan** — no TBD/TODO. Every code step carries real code. Page-composition steps give exact copy, data source, tokens, and layout rather than full JSX: the reference screenshot is the more precise specification for pixel work, and transcribing ~3000 lines of JSX into a plan would make it less accurate, not more. Logic, primitives, and every test are complete and runnable.

**Type consistency** — checked across tasks: `Dish`/`Category`/`formatPrice` (2→7→8→9); `useFavorites` returning `{favorites, isFavorite, toggle}` (7→9; `ready` removed at Task 7 review); `Theme`/`THEME_KEY` (4→4); `SITE` shape (2→6→14); `validateReservation`/`validateContact` (12→14); `GALLERY` (13→13). `FAVORITES_KEY` is exported from `lib/favorites.ts` and imported by its test — consistent. `TOKENS` keys in `lib/contrast.ts` match the CSS custom property names in `globals.css`.

One inconsistency found and fixed: Task 5's `StatBlock` typed `icon` as `keyof typeof ICONS`, but `lib/data/stats.ts` (Task 2) declares `icon` as a bare string via `as const`. The `as const` makes each literal narrow, so this type-checks — but About needs a `leaf` variant, so `leaf` is included in the Task 5 `ICONS` map even though `STATS` doesn't use it.
