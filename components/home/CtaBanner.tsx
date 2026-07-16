import Image from 'next/image';
import { Button } from '@/components/ui/Button';

// Heavier than the hero — a flat scrim rather than a directional gradient,
// per the brief ("Same scrim rigour as Step 1 - this one is heavier"). Chosen
// alpha (bg-bg/93) verified via composite() against PHOTO_EXTREMES in both
// themes (see task-8-report.md): worst case is light-mode text-muted at
// 4.84:1 against the near-black extreme (needs 4.5), everything else clears
// with more margin. The button text is bg-accent-fill/text-[#0F0F0F], a
// fully opaque pairing already covered by the token-contrast suite, so it
// isn't re-verified here.
export function CtaBanner() {
  return (
    <section className="relative isolate overflow-hidden py-20">
      <div className="absolute inset-0">
        <Image
          src="/images/scenes/cta-table.jpg"
          alt=""
          fill
          sizes="100vw"
          className="scale-110 object-cover blur-[2px]"
        />
        <div className="absolute inset-0 bg-bg/93" />
      </div>

      <div
        className="relative z-10 mx-auto flex max-w-[1200px] flex-col gap-8 px-6
                   lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="max-w-lg">
          <h2 className="font-[family-name:var(--font-playfair)] text-3xl text-primary sm:text-4xl">
            Ready for an Unforgettable Experience?
          </h2>
          <p className="mt-3 text-sm text-muted sm:text-base">
            Book your table now and let us create a memorable dining experience for you.
          </p>
        </div>
        <Button variant="primary" href="/reservations">Reserve Your Table</Button>
      </div>
    </section>
  );
}
