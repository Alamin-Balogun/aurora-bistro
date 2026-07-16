import Image from 'next/image';
import { Calendar } from 'lucide-react';
import { Button } from '@/components/ui/Button';

// Same flat-scrim rigour as Home's CtaBanner (bg-bg/93 over a blurred photo,
// verified in task-8-report.md): worst case is light-mode text-muted at
// 4.84:1 against the near-black PHOTO_EXTREMES.shadow extreme (needs 4.5),
// everything else clears with more margin. This section reuses the exact
// same token set (text-primary heading, text-muted subcopy, accent icon,
// opaque accent-fill/#0F0F0F button already covered by the token-contrast
// suite) so that result applies unchanged.
//
// The background photo path (`cta-reserve.jpg`) does not exist yet — Task 10
// generates it. 404s quietly, same as Home's `cta-table.jpg`; expected per
// the brief.
export function MenuCta() {
  return (
    <section className="relative isolate overflow-hidden py-14">
      <div className="absolute inset-0">
        <Image
          src="/images/scenes/cta-reserve.jpg"
          alt=""
          fill
          sizes="100vw"
          className="scale-110 object-cover blur-[2px]"
        />
        <div className="absolute inset-0 bg-bg/93" />
      </div>

      <div
        className="relative z-10 mx-auto flex max-w-[1200px] flex-col gap-8 px-6
                   sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-card border border-hairline">
            <Calendar className="h-6 w-6 text-accent" strokeWidth={1.75} aria-hidden />
          </span>
          <div>
            <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-primary sm:text-3xl">
              Ready to dine with us?
            </h2>
            <p className="mt-1 text-sm text-muted">
              Reserve your table and enjoy an unforgettable experience.
            </p>
          </div>
        </div>
        <Button variant="primary" href="/reservations" className="shrink-0 sm:self-center">
          Book a Table
        </Button>
      </div>
    </section>
  );
}
