import Image from 'next/image';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Button } from '@/components/ui/Button';
import { LaurelWreath } from '@/components/ui/LaurelWreath';
import { AWARDS } from '@/lib/data/about';

const AMBIANCE_IMAGES = [
  { src: '/images/scenes/interior-dining.jpg', alt: 'The Aurora Bistro dining room' },
  { src: '/images/scenes/interior-palms.jpg', alt: 'The Aurora Bistro dining room, softly lit with palms' },
  { src: '/images/scenes/cta-table.jpg', alt: 'A candlelit table setting' },
] as const;

// Split by a vertical hairline at `md:` only (`md:divide-x`); below that the
// two halves stack full-width with no divider at all, per the brief ("drop
// the middle hairline" when stacked) - same divide-x-only-at-breakpoint
// pattern as ValuesGrid and StatsBar.
//
// "VIEW ALL AWARDS" has no destination page in this app's route set (/, /menu,
// /about, /gallery, /reservations, /contact - see lib/data/site.ts), so it
// links to "#" - the same placeholder convention Footer already uses for
// Privacy Policy/Terms of Service.
export function AwardsAmbiance() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-20">
      <div className="grid grid-cols-1 gap-16 md:grid-cols-2 md:gap-0 md:divide-x md:divide-hairline">
        <div className="md:pr-14">
          <Eyebrow dashes="right">AWARDS &amp; RECOGNITION</Eyebrow>
          <h2 className="mt-4 font-[family-name:var(--font-playfair)] text-3xl text-primary sm:text-4xl">
            Recognized for Excellence
          </h2>

          <div className="mt-10 grid grid-cols-3 gap-4">
            {AWARDS.map((award) => (
              <div key={award.year} className="flex flex-col items-center text-center">
                <div className="relative flex h-20 w-20 items-center justify-center">
                  <LaurelWreath className="absolute inset-0 h-full w-full text-accent" />
                  <span className="relative font-[family-name:var(--font-playfair)] text-lg text-accent">
                    {award.year}
                  </span>
                </div>
                <p className="mt-3 text-xs font-semibold leading-snug text-primary">{award.title}</p>
                <p className="mt-1 text-xs text-muted">{award.org}</p>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <Button variant="secondary" href="#">View All Awards</Button>
          </div>
        </div>

        <div className="md:pl-14">
          <Eyebrow dashes="right">OUR AMBIANCE</Eyebrow>
          <h2 className="mt-4 font-[family-name:var(--font-playfair)] text-3xl text-primary sm:text-4xl">
            Designed for Memorable Moments
          </h2>

          <div className="mt-10 grid grid-cols-3 gap-3">
            {AMBIANCE_IMAGES.map((img) => (
              <div key={img.src} className="relative aspect-[3/4] overflow-hidden rounded-card">
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(min-width: 768px) 16vw, 30vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>

          <div className="mt-10">
            <Button variant="secondary" href="/gallery">Explore Gallery</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
