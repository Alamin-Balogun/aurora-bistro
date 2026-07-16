// lucide-react ships no Pinterest glyph, so this is a hand-drawn inline SVG
// sized and stroked to sit alongside lucide icons. Decorative only — the
// parent <a> carries the accessible name via aria-label, so this stays
// aria-hidden.
export function PinterestIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-3.65 19.31c-.05-.8-.09-2.04.02-2.92.1-.8.67-5.1.67-5.1s-.17-.34-.17-.84c0-.79.46-1.38 1.03-1.38.49 0 .72.36.72.8 0 .49-.31 1.22-.47 1.9-.13.57.29 1.03.85 1.03 1.02 0 1.81-1.08 1.81-2.63 0-1.38-.99-2.34-2.4-2.34-1.64 0-2.6 1.22-2.6 2.49 0 .49.19.99.42 1.28a.17.17 0 0 1 .04.16l-.16.63c-.02.11-.08.13-.19.08-.71-.33-1.15-1.36-1.15-2.19 0-1.79 1.3-3.43 3.74-3.43 1.96 0 3.49 1.4 3.49 3.27 0 1.95-1.23 3.53-2.93 3.53-.57 0-1.11-.3-1.29-.65l-.35 1.34c-.13.49-.47 1.1-.7 1.48A10 10 0 1 0 12 2Z" />
    </svg>
  );
}
