'use client';

import { useCallback, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Search } from 'lucide-react';
import { GALLERY, type GalleryTag } from '@/lib/data/gallery';
import { GalleryFilter } from './GalleryFilter';
import { Lightbox } from '@/components/ui/Lightbox';

type FilterKey = GalleryTag | 'all';

// Owns both the active filter and the open lightbox index — the two pieces
// of state GalleryFilter and Lightbox need but shouldn't own themselves
// (GalleryFilter is a plain controlled component; Lightbox only knows about
// whichever `items`/`index` it's handed). This mirrors MenuPreview
// (components/home/MenuPreview.tsx), which owns filter state and renders
// both the pill row and the grid from one component — the only difference
// here is the pill row is its own file (GalleryFilter) rather than inlined.
//
// AnimatePresence + `layout`, `mode="popLayout"`, `initial={false}`: same
// treatment as MenuPreview. This is a click-driven filter change, not a
// scroll-triggered whileInView case, so MotionConfig's global
// reducedMotion="user" policy is sufficient on its own (see MenuPreview's
// file comment for the full reasoning) — no render-time branch on client
// state is introduced here either.
export function MasonryGrid() {
  const [active, setActive] = useState<FilterKey>('all');
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const filtered = active === 'all' ? GALLERY : GALLERY.filter((item) => item.tag === active);

  // Filter pills sit outside the Lightbox's fixed full-screen overlay, so a
  // mouse click can never actually reach them while it's open — but resetting
  // defensively costs nothing and guards any future programmatic caller.
  const changeFilter = useCallback((key: FilterKey) => {
    setActive(key);
    setOpenIndex(null);
  }, []);

  const close = useCallback(() => setOpenIndex(null), []);
  const next = useCallback(() => {
    setOpenIndex((i) => (i === null ? i : (i + 1) % filtered.length));
  }, [filtered.length]);
  const prev = useCallback(() => {
    setOpenIndex((i) => (i === null ? i : (i - 1 + filtered.length) % filtered.length));
  }, [filtered.length]);

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-16">
      <GalleryFilter active={active} onChange={changeFilter} />

      <motion.div layout className="mt-10 columns-1 gap-6 sm:columns-2 lg:columns-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {filtered.map((item, index) => (
            <motion.button
              key={`${item.src}-${item.alt}`}
              type="button"
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              onClick={() => setOpenIndex(index)}
              aria-label={`View ${item.alt}`}
              className="group relative mb-6 block w-full break-inside-avoid overflow-hidden rounded-card
                         border border-hairline transition-transform duration-300 hover:-translate-y-1
                         focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span className="relative block aspect-[4/3] w-full">
                {/* alt="" on the photo itself: the button already carries the
                    accessible name via aria-label above, so an image alt here
                    would double-announce the same text to screen readers. */}
                <Image
                  src={item.src}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span
                  aria-hidden
                  className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0
                             transition-all duration-300 group-hover:bg-black/30 group-hover:opacity-100
                             group-focus-visible:bg-black/30 group-focus-visible:opacity-100"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-bg/90 backdrop-blur-sm">
                    {/* Magnifier glyph: text-accent, never text-accent-fill
                        (Task 7 Critical / Task 13 landmine 4). */}
                    <Search className="h-4 w-4 text-accent" strokeWidth={1.75} aria-hidden />
                  </span>
                </span>
              </span>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>

      {openIndex !== null && (
        <Lightbox items={filtered} index={openIndex} onClose={close} onNext={next} onPrev={prev} />
      )}
    </div>
  );
}
