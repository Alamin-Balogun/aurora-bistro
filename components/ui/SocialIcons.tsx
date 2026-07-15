// The brief assumed lucide-react ships Facebook/Instagram/Twitter and only
// Pinterest needed a hand-drawn fallback. The installed lucide-react version
// (^1.24.0) has dropped brand/logo glyphs entirely (Facebook, Instagram and
// Twitter are `undefined` exports), so all three need the same inline-SVG
// treatment as PinterestIcon. Decorative only — parent <a> carries the
// accessible name via aria-label.
export function FacebookIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.5 21.9v-8.1h2.72l.41-3.16h-3.13V8.62c0-.91.25-1.53 1.56-1.53h1.66V4.26A22.3 22.3 0 0 0 14.3 4.1c-2.4 0-4.04 1.46-4.04 4.15v2.31H7.5v3.16h2.76v8.1c.55.09 1.11.14 1.68.14.57 0 1.05-.04 1.56-.13Z" />
    </svg>
  );
}

export function InstagramIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TwitterIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M22 5.9c-.72.32-1.5.54-2.31.64a4.03 4.03 0 0 0 1.77-2.23 8.06 8.06 0 0 1-2.55.98 4 4 0 0 0-6.9 3.65A11.4 11.4 0 0 1 3.78 4.9a4 4 0 0 0 1.24 5.34 3.98 3.98 0 0 1-1.81-.5v.05a4 4 0 0 0 3.21 3.92c-.58.16-1.2.18-1.8.07a4 4 0 0 0 3.74 2.78 8.03 8.03 0 0 1-5.94 1.66 11.34 11.34 0 0 0 6.14 1.8c7.37 0 11.4-6.11 11.4-11.4l-.01-.52A8.15 8.15 0 0 0 22 5.9Z" />
    </svg>
  );
}
