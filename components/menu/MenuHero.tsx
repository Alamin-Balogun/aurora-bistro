import Image from 'next/image';
import { Leaf } from 'lucide-react';
import { Eyebrow } from '@/components/ui/Eyebrow';

// Starts from Home Hero's verified scrim (`from-bg via-bg/95 to-transparent`,
// see components/home/Hero.tsx and task-8-report.md) over the same photo
// (hero-steak.jpg — the ribeye-on-black shot the reference shows), but does
// NOT ship it unmodified below `sm`. Empirically sampling the rendered
// screenshot (composited pixel colour under the actual photo, not just the
// theoretical PHOTO_EXTREMES) found a real failure: at a 390px viewport the
// text column's content width (390 - 2*24px padding = 342px, ~88% of the
// section) runs well past the gradient's 50% "via" stop, into territory
// where scrim opacity has already fallen off toward the fully-transparent
// "to" stop. Sampled light-mode backdrops there ranged #4e3f3d-#a78e80,
// putting text-muted as low as 1.02:1 and even text-primary at 1.80:1 —
// nowhere near the 4.5:1 floor. The `via` stop alone does not bound the
// worst case once text extends past it; that assumption held for Hero only
// because Hero's own text column stays comfortably left of 50% at every
// width it was checked against.
//
// Fix: below `sm`, drop the gradient and use a fully opaque `bg-bg` — this
// is the same solid-token pairing tests/unit/contrast.test.ts already proves
// meets AA in both themes, so there's nothing new to verify. From `sm` up,
// where the text column has room to sit left of the 50% stop, the original
// gradient (still its own already-verified case) takes over. This is a
// mobile-only deviation from the reference (a desktop screenshot) — logged
// in PROGRESS.md. Home's Hero has the identical latent gap at narrow
// viewports; out of scope to change here (Task 8's component, already
// shipped), flagged in the Task 9 report instead.
export function MenuHero() {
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

      <div className="relative z-10 mx-auto flex min-h-[480px] max-w-[1200px] flex-col justify-center px-6 py-20 sm:min-h-[520px]">
        <div className="max-w-xl">
          <Eyebrow dashes="left">OUR MENU</Eyebrow>

          <h1 className="mt-5 font-[family-name:var(--font-playfair)] text-5xl leading-[1.1] sm:text-6xl">
            <span className="text-primary">A Symphony</span>
            <br />
            <span className="italic text-accent">of Flavors</span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-muted">
            Every dish is a masterpiece, crafted with the finest ingredients and passion for exceptional
            taste.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 text-xs font-medium uppercase tracking-[0.15em]">
            <span className="inline-flex items-center gap-2 text-accent">
              <Leaf className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              Fresh Ingredients
            </span>
            <span className="text-accent" aria-hidden>&bull;</span>
            <span className="text-primary">Expertly Crafted</span>
            <span className="text-accent" aria-hidden>&bull;</span>
            <span className="text-primary">Perfectly Served</span>
          </div>
        </div>
      </div>
    </section>
  );
}
