import Image from 'next/image';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Button } from '@/components/ui/Button';

// Unlike Home's Hero/Menu's MenuHero, the photo here is a standalone right
// column (rounded-card, contained in the max-w grid) rather than a
// full-bleed background with text overlaid on it — no text sits over the
// photo, so this needs no scrim (the constraint's scrim rule only applies
// when text overlaps a photo; it doesn't here). The decorative botanical
// line art is a hand-drawn SVG, aria-hidden and low-opacity, positioned to
// bleed off the left edge of the viewport; `overflow-hidden` on the section
// stops it from introducing horizontal scroll.
export function AboutHero() {
  return (
    <section className="relative isolate overflow-hidden">
      <svg
        aria-hidden="true"
        viewBox="0 0 220 520"
        className="pointer-events-none absolute left-[-90px] top-1/2 hidden h-[520px] w-[220px] -translate-y-1/2
                   text-accent opacity-[0.14] sm:block"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      >
        <path d="M110 10 C60 60 40 140 60 220 C80 300 50 380 110 500" />
        <path d="M70 60 C50 55 40 45 35 30" />
        <path d="M55 110 C33 108 20 100 12 85" />
        <path d="M65 170 C42 172 27 165 17 150" />
        <path d="M60 230 C37 233 21 228 10 214" />
        <path d="M75 290 C52 295 36 291 24 278" />
        <path d="M90 350 C68 357 51 355 38 344" />
        <path d="M100 410 C80 419 63 419 49 410" />
      </svg>

      <div
        className="relative z-10 mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-6 py-20
                   lg:grid-cols-2 lg:gap-16 lg:py-28"
      >
        <div>
          <Eyebrow dashes="left">OUR STORY</Eyebrow>

          <h1 className="mt-5 font-[family-name:var(--font-playfair)] text-5xl leading-[1.1] sm:text-6xl">
            <span className="text-primary">More Than a Restaurant,</span>
            <br />
            <span className="italic text-accent">{"It's an Experience."}</span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-muted">
            At Aurora Bistro, we believe that dining is not just about food, {"it's"} about creating unforgettable
            moments. Every dish we serve is crafted with passion, inspired by tradition, and elevated with
            creativity.
          </p>

          <div className="mt-8">
            <Button variant="secondary" href="#story">Discover Our Journey</Button>
          </div>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-card lg:aspect-auto lg:h-[460px]">
          <Image
            src="/images/scenes/interior-palms.jpg"
            alt="The Aurora Bistro dining room, softly lit with warm pendant lights"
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
