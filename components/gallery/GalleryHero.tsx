import Image from 'next/image';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { GoldDivider } from '@/components/ui/GoldDivider';

// Two-column contained layout (photo as a standalone rounded-card column,
// not a full-bleed background with text overlaid) — same treatment
// AboutHero uses, not Home Hero/Menu's MenuHero. No text sits over the
// photo here either, so no scrim is needed (the Contrast constraint's scrim
// rule only applies when text overlaps a photo).
export function GalleryHero() {
  return (
    <section className="relative isolate overflow-hidden">
      <div
        className="relative z-10 mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-6 py-20
                   lg:grid-cols-2 lg:gap-16 lg:py-28"
      >
        <div>
          <Eyebrow dashes="left">OUR GALLERY</Eyebrow>

          <h1 className="mt-5 font-[family-name:var(--font-playfair)] text-5xl leading-[1.1] sm:text-6xl">
            <span className="text-primary">A Feast for the Eyes</span>
            <br />
            <span className="italic text-accent">Moments Worth Savoring</span>
          </h1>

          <GoldDivider className="mt-6 max-w-xs" />

          <p className="mt-6 max-w-md text-base leading-relaxed text-muted">
            Explore the artistry behind our dishes, the warm ambiance of our restaurant, and the
            unforgettable moments shared by our guests.
          </p>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-card lg:aspect-auto lg:h-[420px]">
          <Image
            src="/images/scenes/cta-table.jpg"
            alt="An elegantly set table at Aurora Bistro, glowing with candlelight"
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
