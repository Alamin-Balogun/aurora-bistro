import Image from 'next/image';
import { Play } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/Eyebrow';

// Scrim contrast is verified, not eyeballed (see task-8-report.md for the
// full composite()/contrastRatio() workup against lib/contrast.ts's
// PHOTO_EXTREMES in both themes, and task-9-report.md for the mobile fix).
//
// Two layers of finding are baked in here:
//
// 1. The gradient's `via` opacity. The brief's `via-bg/80` fails AA twice
//    over at its own "via" stop: light mode over the near-black photo extreme
//    puts text-muted at 3.62:1 and the italic accent-text h1 line at 2.95:1;
//    DARK mode over a bright highlight puts text-muted at 4.34:1. Bumped to
//    /95, which clears AA at both extremes in both themes at the via stop.
//
// 2. But the via stop is NOT the worst case once text extends PAST it. At a
//    390px viewport the text column's content width is ~88% of the section,
//    running well past the 50% via stop into where the scrim has faded toward
//    the transparent "to" stop. Empirically sampling the rendered backdrop
//    there (light mode) found text-muted at ~1.08:1 over the warm steak — a
//    severe failure the composite()-at-the-via-stop maths never saw, because
//    it assumed the text sits at the via stop. (This shipped in Task 8 and
//    was caught during Task 9; the identical MenuHero carries the same fix.)
//
// Fix for (2): below `sm`, drop the gradient and paint a fully opaque `bg-bg`
// — the solid token pairing tests/unit/contrast.test.ts already proves AA in
// both themes, so nothing new to verify. From `sm` up, where the text column
// has room to sit left of the via stop, the verified gradient takes over.
// Trade-off: the hero photo is hidden on mobile (light-mode dark text needs a
// backdrop luminance >= ~0.77, i.e. a near-opaque ivory scrim — there is no
// middle setting that keeps the photo visible AND legible in light mode). A
// stacked photo-top/text-below mobile hero would keep the image; deferred to
// Task 15's responsive/polish pass. Mobile deviation logged in PROGRESS.md.
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src="/images/scenes/hero-steak.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          className="absolute inset-0 bg-bg sm:bg-transparent sm:bg-gradient-to-r sm:from-bg
                     sm:via-bg/95 sm:to-transparent"
        />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[600px] max-w-[1200px] flex-col justify-center px-6 py-24 sm:min-h-[680px] lg:min-h-[760px]">
        <div className="max-w-xl">
          <Eyebrow dashes="left">WELCOME TO AURORA BISTRO</Eyebrow>

          <h1 className="mt-5 font-[family-name:var(--font-playfair)] text-5xl leading-[1.1] sm:text-6xl">
            <span className="text-primary">A Dining Experience</span>
            <br />
            <span className="italic text-accent">{"You'll Never Forget"}</span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-muted">
            Where every dish is a masterpiece crafted with passion, premium ingredients, and unforgettable
            flavors.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Button variant="primary" href="/reservations">Reserve a Table</Button>

            <button
              type="button"
              className="group inline-flex items-center gap-3 rounded-full text-xs font-medium uppercase
                         tracking-[0.15em] text-primary transition-colors hover:text-accent
                         focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span
                className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline
                           transition-colors group-hover:border-accent-fill"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
              </span>
              Watch Our Story
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
