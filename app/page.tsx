'use client';

import { useState } from 'react';

const swatches: Array<{ label: string; className: string; textClassName?: string }> = [
  { label: 'bg-bg', className: 'bg-bg', textClassName: 'text-primary' },
  { label: 'bg-surface', className: 'bg-surface', textClassName: 'text-primary' },
  { label: 'text-primary', className: 'bg-surface', textClassName: 'text-primary' },
  { label: 'text-muted', className: 'bg-surface', textClassName: 'text-muted' },
  { label: 'text-accent', className: 'bg-surface', textClassName: 'text-accent' },
  { label: 'bg-accent-fill', className: 'bg-accent-fill', textClassName: 'text-[#0F0F0F]' },
];

export default function Home() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
  }

  return (
    <main className="min-h-screen bg-bg text-primary p-10">
      <div className="flex items-center justify-between mb-10">
        <h1 className="font-[family-name:var(--font-playfair)] text-4xl">Aurora Bistro — Token Swatch Board</h1>
        <button
          onClick={toggleTheme}
          className="rounded-card border border-hairline bg-surface px-4 py-2 text-primary"
        >
          Toggle theme (current: {theme})
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {swatches.map((s) => (
          <div
            key={s.label}
            className={`${s.className} ${s.textClassName ?? ''} rounded-card border border-hairline p-6 flex items-center justify-center text-lg font-medium`}
          >
            {s.label}
          </div>
        ))}
      </div>

      <div className="mt-10 space-y-2">
        <p className="text-primary">This is text-primary on bg-bg.</p>
        <p className="text-muted">This is text-muted on bg-bg.</p>
        <p className="text-accent">This is text-accent (gold) on bg-bg.</p>
      </div>
    </main>
  );
}
