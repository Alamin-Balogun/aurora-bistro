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
    // MobileDrawer renders as a sibling of <header>, not a child of it.
    // <header> carries backdrop-blur-md (a backdrop-filter), which per spec
    // establishes a new containing block for position:fixed descendants. A
    // MobileDrawer nested inside <header> would resolve its `fixed inset-0`
    // against the header's own small box instead of the viewport — verified
    // in-browser: the drawer collapsed to the header's ~64px height, so its
    // dark/blurred background covered almost nothing and the page content
    // showed through behind the (still overflowing, still visible) link
    // list. Keeping it a sibling avoids that containing-block trap entirely.
    <>
      <header className="sticky top-0 z-50 mx-auto mt-4 max-w-[1200px] rounded-card border border-hairline
                         bg-surface/85 px-6 backdrop-blur-md">
        <nav aria-label="Main" className="flex h-16 items-center justify-between gap-6">
          <Link href="/" aria-label="Aurora Bistro home"><Wordmark /></Link>

          {/* Desktop links appear at lg, not md. At md (768px, iPad portrait)
              the six links + ThemeToggle + "Book a Table" button overflow the
              max-w-[1200px] header's content box (~854px needed in ~720px),
              spilling horizontally. Below lg the hamburger handles navigation
              instead. */}
          <ul className="hidden items-center gap-8 lg:flex">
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
              className="text-primary lg:hidden">
              <Menu className="h-6 w-6" aria-hidden />
            </button>
          </div>
        </nav>
      </header>
      <MobileDrawer open={open} onClose={() => setOpen(false)} />
    </>
  );
}
