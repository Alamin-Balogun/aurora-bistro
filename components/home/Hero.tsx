import Image from 'next/image';
import { Play } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/Eyebrow';

// Scrim contrast is verified, not eyeballed (see task-8-report.md for the
// full composite()/contrastRatio() workup against lib/contrast.ts's
// PHOTO_EXTREMES, in both themes).
//
// The brief specifies `from-bg via-bg/80 to-transparent`. At that opacity the
// *weakest* stop where the text sits (the "via" stop itself) fails AA twice
// over: in light mode against a near-black photo extreme, text-muted lands at
// 3.62:1 (needs 4.5) and the h1's italic accent-text line at 2.95:1 (needs
// 3:1 even under the large-text allowance); in DARK mode against a near-white
// photo extreme (a bright highlight/plate under the scrim), text-muted lands
// at 4.34:1 — also under 4.5. Dark mode is not automatically safe just
// because the scrim colour is dark; it still has to clear the bright end of
// the photo, not only the dark end.
//
// Deviation: bumped the via stop to /95. At that opacity every token clears
// AA at both photo extremes in both themes, with margin (worst case is
// light-mode text-muted at 5.06:1 against the shadow extreme).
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
        <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/95 to-transparent" />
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
