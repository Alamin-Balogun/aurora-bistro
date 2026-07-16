import { Leaf, Heart, HeartHandshake, Star } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { VALUES } from '@/lib/data/about';

// lucide-react has no dedicated "hospitality" glyph, so HeartHandshake
// stands in (a handshake + heart reads as warmth/welcome, distinct from the
// plain Heart used for "Made with Love"). Icon keys must match
// VALUES[number]['icon'] exactly, same indexing pattern as StatBlock's ICONS
// and Footer's SOCIAL_ICONS.
const ICONS = { leaf: Leaf, heart: Heart, hospitality: HeartHandshake, sustainability: Star } as const;

// Vertical hairline dividers only apply at `md:` (`md:divide-x`) — below
// that the grid is 2x2 with no divide utility at all, so dividers are simply
// absent when stacked rather than needing a second code path.
export function ValuesGrid() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-20">
      <SectionHeading eyebrow="OUR VALUES" primary="What Drives Us" align="center" />

      <div
        className="mt-14 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4 md:gap-y-0
                   md:divide-x md:divide-hairline"
      >
        {VALUES.map((value) => {
          const Icon = ICONS[value.icon];
          return (
            <div key={value.label} className="flex flex-col items-center px-4 text-center md:px-6">
              <Icon className="h-9 w-9 text-accent" strokeWidth={1.25} aria-hidden />
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-accent">{value.label}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{value.body}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
