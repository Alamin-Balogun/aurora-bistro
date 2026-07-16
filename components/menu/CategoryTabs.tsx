'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Soup, UtensilsCrossed, CakeSlice, Martini, type LucideIcon } from 'lucide-react';
import { CATEGORY_ORDER, CATEGORY_LABELS, type Category } from '@/lib/data/menu';
import { sectionId } from './section-id';

// lucide-react 1.24.0 ships no cloche/serving-dome glyph for "Main Courses"
// (the reference's icon). UtensilsCrossed is the closest available semantic
// stand-in — logged in PROGRESS.md as a deviation.
const ICONS: Record<Category, LucideIcon> = {
  starters: Soup,
  mains: UtensilsCrossed,
  desserts: CakeSlice,
  drinks: Martini,
};

// The offset both the IntersectionObserver band and each section's
// scroll-margin (CategorySection.tsx) need to clear: Navbar's sticky box is
// mt-4 (16px) + h-16 (64px) = 80px = `top-20`, so this tab bar's own `top-20`
// sits its top edge flush with the navbar's bottom edge. Add this bar's own
// ~64-72px height and a little breathing room to get the number sections
// need to scroll-margin past both sticky layers.
const STICKY_CLEARANCE_PX = 150;

// The active tab is driven by which section is in view. Initial state is
// deterministic on both server and the first client render — it defaults to
// the first category and never reads scroll position or `window` during
// render. The IntersectionObserver that keeps it synced to scroll position
// is created inside useEffect, strictly after the first paint, so there is
// no render-time branch on client-only state to disagree between server and
// client (the hydration-mismatch bug class this project already shipped once
// in Reveal.tsx).
export function CategoryTabs() {
  const [active, setActive] = useState<Category>(CATEGORY_ORDER[0]);
  const tabRefs = useRef<Map<Category, HTMLButtonElement>>(new Map());

  useEffect(() => {
    const sections = CATEGORY_ORDER
      .map((cat) => {
        const el = document.getElementById(sectionId(cat));
        return el ? { cat, el } : null;
      })
      .filter((entry): entry is { cat: Category; el: HTMLElement } => entry !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const match = sections.find((s) => s.el === entry.target);
          if (match) setActive(match.cat);
        }
      },
      // A thin band starting just below the sticky navbar + tab bar, closed
      // off well before the bottom of the viewport so only the section
      // currently under the tabs is ever "active".
      { rootMargin: `-${STICKY_CLEARANCE_PX}px 0px -60% 0px`, threshold: 0 }
    );

    sections.forEach(({ el }) => observer.observe(el));

    // MenuHero is taller than the observing band, so at scrollY 0 no section
    // has entered it yet — the observer alone never fires for "starters" on
    // load, it only fires once the user scrolls past the hero. That's a
    // no-op on first mount (useState already defaults to CATEGORY_ORDER[0]),
    // but it leaves the tab stuck on whatever was last active if a visitor
    // scrolls to the bottom and then jumps straight back to the top (a
    // scrollbar drag, not a gradual scroll). This plain scroll listener
    // patches that: above the first section, force the first category,
    // independent of the observer. It never reads scroll position during
    // render — only inside this effect/event handler, after mount — so it
    // carries no hydration risk.
    const firstSection = sections[0]?.el;
    const handleScroll = () => {
      if (firstSection && window.scrollY < firstSection.offsetTop - STICKY_CLEARANCE_PX) {
        setActive(CATEGORY_ORDER[0]);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const select = useCallback((cat: Category) => {
    setActive(cat);
    document.getElementById(sectionId(cat))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const delta = event.key === 'ArrowRight' ? 1 : -1;
      const nextIndex = (index + delta + CATEGORY_ORDER.length) % CATEGORY_ORDER.length;
      const next = CATEGORY_ORDER[nextIndex];
      select(next);
      tabRefs.current.get(next)?.focus();
    },
    [select]
  );

  // `bg-surface/97`, not the brief's literal `/90`: this bar sticks over
  // scrolling CategorySection content, and a DishCard row's 80-96px
  // thumbnail can pass directly underneath it mid-scroll — so, per the
  // Contrast global constraint, the blend has to be checked with composite()
  // against PHOTO_EXTREMES, not just against the flat `surface` token. At
  // /90 the active tab's text-accent label over a composited near-black
  // shadow extreme in light mode measured 3.95:1 — under the 4.5:1 text
  // floor (this is normal 12px label text, not "large text", so 3:1 doesn't
  // apply here the way it does for FavoriteHeart's icon). /97 clears it with
  // margin: worst case is that same light/shadow pairing at 4.59:1;
  // everything else (muted-label states, both photo extremes, both themes)
  // comes out higher. See task-9-report.md for the full composite() workup.
  return (
    <div className="sticky top-20 z-40 border-b border-hairline bg-surface/97 backdrop-blur">
      <div
        role="tablist"
        aria-label="Menu categories"
        className="mx-auto flex max-w-[1200px] divide-x divide-hairline overflow-x-auto px-6"
      >
        {CATEGORY_ORDER.map((cat, index) => {
          const Icon = ICONS[cat];
          const isActive = active === cat;
          return (
            <button
              key={cat}
              ref={(el) => {
                if (el) tabRefs.current.set(cat, el);
              }}
              type="button"
              role="tab"
              id={`tab-${cat}`}
              aria-selected={isActive}
              aria-controls={sectionId(cat)}
              tabIndex={isActive ? 0 : -1}
              onClick={() => select(cat)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-5 py-4 text-xs
                         font-medium uppercase tracking-[0.12em] transition-colors focus-visible:outline-2
                         focus-visible:outline-offset-2 focus-visible:outline-accent sm:py-5 ${
                           isActive
                             ? 'border-accent text-accent'
                             : 'border-transparent text-muted hover:text-primary'
                         }`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              {CATEGORY_LABELS[cat]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
