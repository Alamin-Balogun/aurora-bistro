import { Sparkle } from 'lucide-react';

// Thin gold hairline with a small four-point sparkle glyph, the ornament the
// reference (docs/references/reservations.png) repeats under the Reservation
// Hero subcopy and above InfoRail's "Important Information" list. Decorative
// only — aria-hidden — so it never disturbs the reading order of the actual
// content around it.
export function GoldDivider({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden className={`flex items-center gap-3 ${className}`}>
      <span className="h-px flex-1 bg-accent/25" />
      <Sparkle className="h-3 w-3 shrink-0 text-accent" strokeWidth={1.5} />
      <span className="h-px flex-1 bg-accent/25" />
    </div>
  );
}
