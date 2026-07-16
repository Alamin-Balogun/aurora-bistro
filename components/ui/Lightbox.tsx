'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { GalleryItem } from '@/lib/data/gallery';

type Props = {
  items: GalleryItem[];
  index: number;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
};

// Accessible dialog, following the focus-management pattern this project
// already solved in components/layout/MobileDrawer.tsx: capture the
// triggering element on open, trap Tab inside the dialog, restore both
// scroll and focus on close. The parent (MasonryGrid) only ever renders this
// component while a lightbox item is open — mount = open, unmount = close —
// so there's no separate `open` boolean prop to gate on the way
// MobileDrawer's is; mounting IS the open transition.
//
// Split into two effects rather than MobileDrawer's one, deliberately:
//
// 1. A mount/unmount-only effect (empty deps) owns the "session-scoped"
//    concerns — capturing the trigger, locking body scroll, moving focus
//    into the dialog once — and only tears them down on unmount.
// 2. A keydown effect that depends on [onClose, onNext, onPrev] owns
//    Escape/Arrow navigation and the Tab focus trap. It re-subscribes
//    whenever those callbacks change identity (which happens on every
//    Next/Prev click, since MasonryGrid recomputes them from the new
//    index), but never touches scroll lock or re-steals focus — so
//    navigating between images doesn't yank keyboard focus back to the
//    close button on every arrow press.
//
// All document/window access happens inside these effects (or the keydown
// handler they register), never during render — a render-time `document`
// read would be an SSR crash / hydration mismatch (Task 13 landmine 1).
//
// Rendered via createPortal into document.body rather than in place. This
// isn't cosmetic: MasonryGrid (this component's only caller) is wrapped in
// a page-level <Reveal>, and framer-motion leaves a non-'none' inline
// `transform` on Reveal's motion.div even after its entrance animation has
// fully settled (observed: `matrix(1, 0, 0, 1, 0, 0.0994088)`, a sub-pixel
// residual from the easing curve asymptotically approaching, but never
// exactly reaching, its rest value). Per the CSS spec, ANY non-'none'
// `transform` on an ancestor establishes a new containing block for
// descendant `position: fixed` elements — so without the portal, this
// dialog's `fixed inset-0` silently resolves against the Reveal wrapper's
// box instead of the viewport, breaking both its size and position (caught
// empirically: at 390px width the dialog rendered ~4500px tall, pinned to
// wherever the Reveal wrapper's box happened to start, not the actual
// viewport). MobileDrawer never hit this because it's rendered by Navbar,
// which sits outside any Reveal. Portaling to document.body sidesteps the
// containing-block problem entirely, independent of where in the React
// tree the caller happens to sit — the correct general fix for a modal, not
// a one-off patch for this one Reveal ancestor. `document.body` is only
// ever touched here because this component is conditionally mounted from a
// client-side state change (MasonryGrid's click handler) — it never renders
// during SSR, so this isn't a render-time `document` read despite appearing
// in the component body rather than inside useEffect.
export function Lightbox({ items, index, onClose, onNext, onPrev }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  // Session-scoped setup: runs once when the dialog mounts, tears down once
  // when it unmounts. Deliberately NOT re-run on index change (see file
  // comment above).
  useEffect(() => {
    triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.querySelector<HTMLElement>('button')?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
      const trigger = triggerRef.current;
      triggerRef.current = null;
      if (trigger && document.body.contains(trigger)) {
        trigger.focus();
      }
    };
  }, []);

  // Keyboard behaviour: Escape closes, Left/Right navigate, Tab is trapped
  // inside the dialog's focusable controls (close/prev/next buttons).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key === 'ArrowRight') { onNext(); return; }
      if (e.key === 'ArrowLeft') { onPrev(); return; }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>('button');
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose, onNext, onPrev]);

  const item = items[index];
  if (!item) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Gallery image ${index + 1} of ${items.length}: ${item.alt}`}
      ref={dialogRef}
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 sm:p-8"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close gallery"
        className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full
                   border border-white/20 text-white transition-colors hover:border-white/50
                   focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <X className="h-5 w-5" aria-hidden />
      </button>

      {items.length > 1 && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onPrev(); }}
          aria-label="Previous image"
          className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center
                     rounded-full border border-white/20 text-white transition-colors hover:border-white/50
                     focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
                     sm:left-4"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden />
        </button>
      )}

      {items.length > 1 && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onNext(); }}
          aria-label="Next image"
          className="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center
                     rounded-full border border-white/20 text-white transition-colors hover:border-white/50
                     focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
                     sm:right-4"
        >
          <ChevronRight className="h-5 w-5" aria-hidden />
        </button>
      )}

      <div onClick={(e) => e.stopPropagation()} className="flex max-h-full w-full max-w-5xl flex-col">
        <div className="relative h-[55vh] w-full overflow-hidden rounded-t-card bg-black sm:h-[70vh]">
          <Image
            src={item.src}
            alt=""
            fill
            sizes="(min-width: 1024px) 80vw, 100vw"
            className="object-contain"
          />
        </div>

        {/* Fixed near-black scrim regardless of site theme (a lightbox is
            its own dark chrome, not a themed page section), verified via
            lib/contrast.ts's composite()/contrastRatio() against
            PHOTO_EXTREMES at this exact alpha: white text on bg-black/85
            composited over the *brightest* photo extreme (#EDE6DA) still
            resolves to 15.7:1, and the muted caption tone resolves to 6:1 —
            both clear the 4.5:1 AA floor with margin (the darker photo
            extreme is even safer). Raw white/white-70 is used instead of
            the theme's text-primary/text-muted tokens deliberately: those
            tokens flip to near-black in light mode, which would fail
            against this scrim. */}
        <div className="rounded-b-card bg-black/85 px-5 py-4 sm:px-6">
          <p className="text-xs uppercase tracking-[0.15em] text-white/60">
            {index + 1} / {items.length}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-white sm:text-base">{item.alt}</p>
        </div>
      </div>
    </div>,
    document.body
  );
}
