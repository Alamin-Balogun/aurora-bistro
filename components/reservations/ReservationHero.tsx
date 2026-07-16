import Image from 'next/image';
import { CalendarDays, Clock, UtensilsCrossed } from 'lucide-react';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { GoldDivider } from '@/components/ui/GoldDivider';

const FEATURES = [
  { icon: CalendarDays, title: 'Easy Booking', copy: 'Quick and simple reservation process' },
  { icon: Clock, title: 'Flexible Hours', copy: 'Choose your preferred date and time' },
  // lucide-react 1.24.0 has no cloche/serving-dome glyph — the same gap
  // Menu's CategoryTabs hit for "Main Courses" (see PROGRESS.md). Reusing
  // its resolution, UtensilsCrossed, rather than inventing a new stand-in.
  { icon: UtensilsCrossed, title: 'Special Experience', copy: 'Exceptional service every time' },
] as const;

// Text column never overlaps the photo (it's a standalone right column, not
// a full-bleed background), so no scrim is needed — same reasoning as
// AboutHero, which this structurally mirrors.
export function ReservationHero() {
  return (
    <section className="relative isolate overflow-hidden">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-6 py-20 lg:grid-cols-2 lg:gap-16 lg:py-28">
        <div>
          <Eyebrow dashes="left">RESERVATIONS</Eyebrow>

          <h1 className="mt-5 font-[family-name:var(--font-playfair)] text-5xl leading-[1.1] sm:text-6xl">
            <span className="text-primary">Reserve Your Table</span>
            <br />
            <span className="italic text-accent">For an Unforgettable</span>
            <br />
            <span className="italic text-accent">Experience</span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-muted">
            Whether {"it's"} a romantic dinner, a family gathering, or a special celebration, {"we'll"} make it
            memorable.
          </p>

          <GoldDivider className="mt-8 max-w-xs" />

          <div className="mt-8 flex flex-wrap gap-x-10 gap-y-6">
            {FEATURES.map(({ icon: Icon, title, copy }) => (
              <div key={title} className="max-w-[160px]">
                <Icon className="h-6 w-6 text-accent" strokeWidth={1.5} aria-hidden />
                <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-accent">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">{copy}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-card lg:aspect-auto lg:h-[520px]">
          <Image
            src="/images/scenes/cta-table.jpg"
            alt="An intimate table set with wine glasses and candlelight, ready for guests"
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
