import Image from 'next/image';
import { CheckCircle2 } from 'lucide-react';
import { SITE } from '@/lib/data/site';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { GoldDivider } from '@/components/ui/GoldDivider';
import { Wordmark } from '@/components/ui/Wordmark';

const CHECKLIST = [
  'Reservations are recommended, especially on weekends.',
  'We hold your table for 15 minutes past your reservation time.',
  'For parties of 8 or more, please contact us directly.',
  'Cancellations made less than 2 hours in advance may be subject to a fee.',
] as const;

// The reference's InfoRail photo card shows "AURORA" branding directly on a
// marble backdrop (docs/references/reservations.png) — we have no
// branded-interior asset and won't spend a generation credit on one, so
// `interior-palms.jpg` stands in (logged in PROGRESS.md). Rather than
// chasing a translucent scrim alpha that has to clear AA against BOTH the
// dark-shadow and warm-highlight ends of an unknown photo in both themes
// (the maths never converges past ~4.1:1 for accent-text in light mode
// short of painting out the photo entirely — see task-12-report.md), the
// wordmark sits on a fully opaque `bg-surface` caption bar instead. That's
// the same text-primary/accent-text-on-surface pairing tests/unit/
// contrast.test.ts already proves >=4.5:1 in both themes, so nothing new to
// verify, and it still reads as a "branded card" the way the reference
// intends.
// Rendered as the right-hand column inside ReservationForm's bordered
// panel (docs/references/reservations.png shows one enclosing card for both
// the form and this rail) — no border/surface/padding of its own here, the
// parent panel already supplies that.
export function InfoRail() {
  return (
    <div className="flex h-full flex-col gap-8">
      <div className="relative aspect-[4/3] overflow-hidden rounded-card">
        <Image
          src="/images/scenes/interior-palms.jpg"
          alt="The Aurora Bistro dining room set for a private table"
          fill
          sizes="(min-width: 1024px) 33vw, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 flex justify-center bg-surface px-6 py-5">
          <Wordmark size="lg" />
        </div>
      </div>

      <div>
        <Eyebrow dashes="left">OPENING HOURS</Eyebrow>
        <dl className="mt-5 space-y-3">
          {SITE.hours.map((h) => (
            <div
              key={h.days}
              className="flex items-center justify-between gap-4 border-b border-hairline pb-3 text-sm last:border-0 last:pb-0"
            >
              <dt className="text-primary">{h.days}</dt>
              <dd className="text-muted">{h.time}</dd>
            </div>
          ))}
        </dl>
      </div>

      <GoldDivider />

      <div>
        <Eyebrow dashes="left">IMPORTANT INFORMATION</Eyebrow>
        <ul className="mt-5 space-y-4">
          {CHECKLIST.map((item) => (
            <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-muted">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
