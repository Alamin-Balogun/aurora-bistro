// lucide-react ships no laurel-wreath glyph (checked: no `laurel`/`wreath`
// icon in node_modules/lucide-react), so this is a hand-drawn inline SVG in
// the same spirit as PinterestIcon — two mirrored curling branches, open at
// the top so a year number can sit in the gap. Decorative only, aria-hidden;
// the badge's accessible content is the year/title/org text next to it.
export function LaurelWreath({ className = 'h-16 w-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M46 92 C20 86 7 66 9 42 C10 29 17 18 28 11" />
        <path d="M15 27 L7 24 M18 21 L11 16 M23 15 L17 10" />
        <path d="M14 39 L5 37 M15 50 L6 49 M19 61 L10 61 M25 71 L17 74 M33 80 L26 85" />

        <path d="M54 92 C80 86 93 66 91 42 C90 29 83 18 72 11" />
        <path d="M85 27 L93 24 M82 21 L89 16 M77 15 L83 10" />
        <path d="M86 39 L95 37 M85 50 L94 49 M81 61 L90 61 M75 71 L83 74 M67 80 L74 85" />
      </g>
    </svg>
  );
}
