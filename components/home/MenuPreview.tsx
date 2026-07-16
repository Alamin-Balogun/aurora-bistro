'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Button } from '@/components/ui/Button';
import { DishCard } from '@/components/ui/DishCard';
import { dishById, PREVIEW_IDS, CATEGORY_ORDER, CATEGORY_LABELS, type Category, type Dish } from '@/lib/data/menu';

const dishes = PREVIEW_IDS.map(dishById).filter((d): d is Dish => Boolean(d));

type FilterKey = Category | 'all';

// Derived from the canonical CATEGORY_ORDER/CATEGORY_LABELS map in
// lib/data/menu.ts, not a third hardcoded copy of "Main Courses" etc. The
// 'all' entry has no canonical counterpart (it's a MenuPreview-only filter
// state), so it's prepended locally.
const FILTERS: ReadonlyArray<{ key: FilterKey; label: string }> = [
  { key: 'all', label: 'All' },
  ...CATEGORY_ORDER.map((key) => ({ key, label: CATEGORY_LABELS[key] })),
];

// Filtering only ever operates on the 5 PREVIEW_IDS dishes (per the brief),
// not the full MENU. AnimatePresence's exit/enter here is triggered by a
// click, not a scroll-triggered whileInView like Reveal — so there's no
// below-the-fold window where a reduced-motion visitor would sit at a
// half-applied `initial` state (the bug class Reveal's CSS override exists
// for). `animate` resolves immediately on mount regardless of viewport
// position, so MotionConfig's global reducedMotion="user" policy (which
// snaps rather than tweens) is sufficient on its own here.
export function MenuPreview() {
  const [active, setActive] = useState<FilterKey>('all');
  const filtered = active === 'all' ? dishes : dishes.filter((d) => d.category === active);

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-20">
      <SectionHeading eyebrow="OUR MENU" primary="A World of Flavors" align="center" />

      <div
        role="group"
        aria-label="Filter menu by category"
        className="mt-10 flex flex-wrap justify-center gap-3"
      >
        {FILTERS.map((f) => {
          const isActive = active === f.key;
          return (
            <button
              key={f.key}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActive(f.key)}
              className={`rounded-full px-5 py-2 text-xs font-medium uppercase tracking-[0.12em]
                         transition-colors focus-visible:outline-2 focus-visible:outline-offset-2
                         focus-visible:outline-accent ${
                           isActive
                             ? 'bg-accent-fill text-[#0F0F0F]'
                             : 'border border-hairline text-muted hover:text-primary'
                         }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <motion.div layout className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
        <AnimatePresence mode="popLayout" initial={false}>
          {filtered.map((dish) => (
            <motion.div
              key={dish.id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <DishCard dish={dish} variant="card" />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      <div className="mt-12 flex justify-center">
        <Button variant="secondary" href="/menu">Explore Full Menu</Button>
      </div>
    </section>
  );
}
