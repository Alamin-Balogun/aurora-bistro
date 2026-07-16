'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { SITE } from '@/lib/data/site';

export function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Snapshot of the element that had focus when the drawer opened (almost
  // always the hamburger button), restored on close so keyboard/screen-reader
  // users don't get dropped back to <body> when the dialog unmounts.
  const triggerRef = useRef<HTMLElement | null>(null);
  // True when the drawer is being closed because of a route change rather
  // than an explicit Escape/X dismissal. Route navigation is itself the
  // user's intended action — yanking focus back up to the hamburger after
  // they've just followed a link to a new page would be more disorienting
  // than helpful, so we deliberately skip focus restoration on that path.
  const closedByRouteChangeRef = useRef(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      // usePathname's dependency "changes" from unset to its initial value
      // on mount too; only real navigations after mount should count.
      isFirstRender.current = false;
      return;
    }
    closedByRouteChangeRef.current = true;
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    // Reset any stale flag left over from a navigation that happened while
    // the drawer was already closed (which would never have reached the
    // cleanup below to clear it).
    closedByRouteChangeRef.current = false;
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
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;

      const wasRouteChange = closedByRouteChangeRef.current;
      closedByRouteChangeRef.current = false;
      const trigger = triggerRef.current;
      triggerRef.current = null;
      if (!wasRouteChange && trigger && document.body.contains(trigger)) {
        trigger.focus();
      }
    };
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
            <Link
              href={l.href}
              aria-current={pathname === l.href ? 'page' : undefined}
              className="font-[family-name:var(--font-playfair)] text-3xl text-primary"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
