import { UtensilsCrossed, Armchair, Martini, CalendarDays, type LucideIcon } from 'lucide-react';
import { GALLERY_FILTERS, type GalleryTag } from '@/lib/data/gallery';

type FilterKey = GalleryTag | 'all';

// The reference shows no icon on the "All" pill, only on the four category
// pills — Record<GalleryTag, ...> (not FilterKey) so 'all' has no entry to
// accidentally render.
const ICONS: Record<GalleryTag, LucideIcon> = {
  food: UtensilsCrossed,
  interior: Armchair,
  drinks: Martini,
  events: CalendarDays,
};

type Props = {
  active: FilterKey;
  onChange: (key: FilterKey) => void;
};

// Controlled pill group, same shape as MenuPreview's inline filter bar
// (components/home/MenuPreview.tsx) but extracted to its own component per
// Task 13's brief. Active pill = gold OUTLINE (`border-accent-fill
// text-accent`), never a gold fill — accent-fill is a fill-only role
// (Task 7 Critical); a filled pill here would put text-on-text-adjacent
// gold-on-gold, which is also exactly what the reference does NOT show (its
// active "ALL" pill is a hollow gold-bordered oval).
export function GalleryFilter({ active, onChange }: Props) {
  return (
    <div
      role="group"
      aria-label="Filter gallery by category"
      className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-hairline
                 bg-surface px-4 py-3 sm:justify-between sm:gap-4 sm:px-6"
    >
      {GALLERY_FILTERS.map((f) => {
        const isActive = active === f.key;
        const Icon = f.key === 'all' ? null : ICONS[f.key];
        return (
          <button
            key={f.key}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(f.key)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium
                       uppercase tracking-[0.12em] transition-colors focus-visible:outline-2
                       focus-visible:outline-offset-2 focus-visible:outline-accent ${
                         isActive
                           ? 'border-accent-fill text-accent'
                           : 'border-transparent text-muted hover:text-primary'
                       }`}
          >
            {Icon && <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />}
            {f.label}
          </button>
        );
      })}
    </div>
  );
}
