import { ArrowRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { SITE } from '@/lib/data/site';
import { directionsHref } from '@/lib/directions';

// Abbreviated day-range labels for the compact InfoBar column. Time values
// still come straight from SITE.hours (canonical, unchanged) — only the
// day-range label is shortened for a narrow column, matching the reference's
// "Mon – Thu: 11:00 AM – 10:00 PM" style. Relies on SITE.hours keeping its
// documented 3-entry order (Global Constraints: "Mon–Thu / Fri–Sat / Sun").
const HOUR_LABELS = ['Mon – Thu', 'Fri – Sat', 'Sun'] as const;

// Cosmetic only: swaps the plain hyphen SITE.hours' `time` strings use for
// an en dash, matching the reference's "11:00 AM – 10:00 PM" styling. The
// underlying value is untouched — this never runs anywhere else the raw
// SITE.hours string is displayed (e.g. Footer keeps the hyphen as-is).
function withEnDash(time: string): string {
  return time.replace(' - ', ' – ');
}

export function InfoBar() {
  const href = directionsHref();

  return (
    <section className="mx-auto max-w-[1200px] px-6">
      <div
        className="grid grid-cols-2 gap-x-6 gap-y-8 rounded-card border border-hairline bg-surface p-8
                   md:grid-cols-4 md:gap-x-8 md:divide-x md:divide-hairline"
      >
        <div className="md:pr-8">
          <MapPin className="h-5 w-5 text-accent" strokeWidth={1.75} aria-hidden />
          <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-accent">Location</p>
          <p className="mt-2 text-sm leading-relaxed text-primary">
            {SITE.address.line1}
            <br />
            {SITE.address.line2}
          </p>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.1em]
                       text-accent transition-colors hover:text-primary focus-visible:outline-2
                       focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Get Directions
            <ArrowRight className="h-3 w-3" aria-hidden />
          </a>
        </div>

        <div className="md:px-8">
          <Phone className="h-5 w-5 text-accent" strokeWidth={1.75} aria-hidden />
          <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-accent">Phone</p>
          <p className="mt-2 text-sm text-primary">
            <a href={`tel:${SITE.phone}`} className="transition-colors hover:text-accent">
              {SITE.phone}
            </a>
          </p>
          <p className="mt-1 text-xs text-muted">{SITE.phoneHours}</p>
        </div>

        <div className="md:px-8">
          <Mail className="h-5 w-5 text-accent" strokeWidth={1.75} aria-hidden />
          <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-accent">Email</p>
          <p className="mt-2 text-sm text-primary">
            <a href={`mailto:${SITE.email}`} className="break-words transition-colors hover:text-accent">
              {SITE.email}
            </a>
          </p>
          <p className="mt-1 text-xs text-muted">We reply within 24 hours</p>
        </div>

        <div className="md:pl-8">
          <Clock className="h-5 w-5 text-accent" strokeWidth={1.75} aria-hidden />
          <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-accent">Opening Hours</p>
          <dl className="mt-2 space-y-1">
            {SITE.hours.map((h, i) => (
              <div key={h.days} className="text-sm text-primary">
                <dt className="inline">{HOUR_LABELS[i]}:</dt>{' '}
                <dd className="m-0 inline text-muted">{withEnDash(h.time)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
