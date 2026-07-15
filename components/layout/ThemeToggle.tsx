'use client';

import { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { THEME_KEY, DEFAULT_THEME, isTheme, type Theme } from '@/lib/theme';

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // One-time sync from the pre-hydration ThemeScript's attribute (a DOM
    // value React doesn't own) into component state, plus the mount flag
    // that unlocks rendering theme-dependent UI post-hydration. Both are
    // read-once-on-mount, not a reaction to changing props/state, so this
    // doesn't cascade.
    const attr = document.documentElement.getAttribute('data-theme');
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
