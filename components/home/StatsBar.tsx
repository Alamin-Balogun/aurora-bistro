import { StatBlock } from '@/components/ui/StatBlock';
import { STATS } from '@/lib/data/stats';

// bg-surface/90 sits over the tail end of the hero photo where this strip
// overlaps its lower edge — a translucent surface over photography, so it
// needs the composite() treatment too, not just token-vs-token. Verified in
// both themes against PHOTO_EXTREMES (see task-8-report.md): worst case is
// light-mode text-muted at 4.84:1 (needs 4.5) and the icon (accent-text, held
// to the 3:1 graphical-control bar) at 3.95:1. Both clear with margin, so the
// brief's /90 figure is used as specified — no deviation needed here, unlike
// the hero scrim.
export function StatsBar() {
  return (
    <div className="relative z-10 mx-auto -mt-16 max-w-[1100px] px-6 sm:-mt-20">
      <div
        className="grid grid-cols-2 gap-y-8 rounded-card border border-hairline bg-surface/90 px-6 py-8
                   backdrop-blur sm:px-10 md:grid-cols-4 md:gap-y-0 md:divide-x md:divide-hairline"
      >
        {STATS.map((stat) => (
          <div key={stat.label} className="flex justify-center px-2 md:px-6">
            <StatBlock icon={stat.icon} value={stat.value} label={stat.label} />
          </div>
        ))}
      </div>
    </div>
  );
}
