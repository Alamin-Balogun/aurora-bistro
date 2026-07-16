'use client';

import { useState, type FormEvent } from 'react';
import { Calendar, Check, Clock, Mail, Phone, ShieldCheck, SquarePen, User, Users } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Field } from '@/components/ui/Field';
import { InfoRail } from './InfoRail';
import { validateReservation, type ReservationValues } from '@/lib/validation';

const GUEST_OPTIONS = ['1', '2', '3', '4', '5', '6', '7', '8+'];

// 30-minute slots spanning the widest opening window in SITE.hours
// (11:00 AM - 11:00 PM, Fri-Sat), last seating half an hour before close.
function buildTimeOptions(): string[] {
  const slots: string[] = [];
  for (let minutes = 11 * 60; minutes <= 22 * 60 + 30; minutes += 30) {
    const h24 = Math.floor(minutes / 60);
    const m = minutes % 60;
    const period = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    slots.push(`${h12}:${String(m).padStart(2, '0')} ${period}`);
  }
  return slots;
}

const TIME_OPTIONS = buildTimeOptions();

// Order matches the form's visual/tab order, and is the order the submit
// handler walks to find the first invalid field to focus.
const FIELD_ORDER: (keyof ReservationValues)[] = ['name', 'email', 'phone', 'guests', 'date', 'time'];

const EMPTY_VALUES: ReservationValues = {
  name: '',
  email: '',
  phone: '',
  guests: '',
  date: '',
  time: '',
  notes: '',
};

// `min` on the date input is a UX nicety (native browser calendars grey out
// earlier dates) — the real past-date rejection is `validateReservation`'s
// local-date-string compare, which runs regardless of what the browser's
// date picker allows through.
function todayISODate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// Hydration-safety note (Reveal's bug class, see components/ui/Reveal.tsx):
// both the "focus first invalid field" behaviour and the form->success swap
// are driven exclusively by this component's event handlers (handleSubmit,
// reset), which only ever run after a user interaction post-hydration. There
// is no render-time branch on a browser-only API (no useReducedMotion-style
// media read, no window/DOM check feeding a conditional element type at
// render). `submitted` starts `false` identically on server and client, so
// server and client render the same form markup on first paint; the success
// panel only ever appears in response to a click.
export function ReservationForm() {
  const [values, setValues] = useState<ReservationValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  function update<K extends keyof ReservationValues>(key: K, value: ReservationValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateReservation(values);
    setErrors(nextErrors);

    const firstInvalid = FIELD_ORDER.find((key) => nextErrors[key]);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    setSubmitted(true);
  }

  function reset() {
    setValues(EMPTY_VALUES);
    setErrors({});
    setSubmitted(false);
  }

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-10 lg:py-14">
      <div
        className="grid grid-cols-1 gap-10 rounded-card border border-hairline bg-surface p-8 lg:grid-cols-[1fr_380px]
                   lg:gap-12 lg:p-10"
      >
        <div>
          <Eyebrow dashes="left">BOOK A TABLE</Eyebrow>
          <h2 className="mt-4 font-[family-name:var(--font-playfair)] text-3xl leading-[1.15] text-primary sm:text-4xl">
            {"We Can't Wait to Welcome You"}
          </h2>

          {submitted ? (
            <SuccessPanel onReset={reset} />
          ) : (
            <form noValidate onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <Field
                id="name"
                label="Full Name"
                icon={User}
                placeholder="Enter your full name"
                autoComplete="name"
                value={values.name}
                error={errors.name}
                onChange={(e) => update('name', e.target.value)}
              />

              <Field
                id="email"
                label="Email Address"
                icon={Mail}
                type="email"
                placeholder="Enter your email"
                autoComplete="email"
                value={values.email}
                error={errors.email}
                onChange={(e) => update('email', e.target.value)}
              />

              <Field
                id="phone"
                label="Phone Number"
                icon={Phone}
                type="tel"
                placeholder="Enter your phone number"
                autoComplete="tel"
                value={values.phone}
                error={errors.phone}
                onChange={(e) => update('phone', e.target.value)}
              />

              <Field
                id="guests"
                label="Number of Guests"
                icon={Users}
                as="select"
                value={values.guests}
                error={errors.guests}
                onChange={(e) => update('guests', e.target.value)}
              >
                <option value="" disabled>Select guests</option>
                {GUEST_OPTIONS.map((g) => (
                  <option key={g} value={g}>{g} {g === '1' ? 'Guest' : 'Guests'}</option>
                ))}
              </Field>

              <Field
                id="date"
                label="Date"
                icon={Calendar}
                type="date"
                min={todayISODate()}
                value={values.date}
                error={errors.date}
                onChange={(e) => update('date', e.target.value)}
              />

              <Field
                id="time"
                label="Time"
                icon={Clock}
                as="select"
                value={values.time}
                error={errors.time}
                onChange={(e) => update('time', e.target.value)}
              >
                <option value="" disabled>Select time</option>
                {TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </Field>

              <Field
                id="notes"
                label="Special Requests"
                hint="Optional"
                icon={SquarePen}
                as="textarea"
                rows={4}
                placeholder="Any special requests or notes?"
                value={values.notes}
                onChange={(e) => update('notes', e.target.value)}
                className="sm:col-span-2"
              />

              <div className="sm:col-span-2">
                <Button type="submit" variant="primary" className="w-full justify-center">
                  CONFIRM RESERVATION
                </Button>
                <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden />
                  Your information is secure and will not be shared.
                </p>
              </div>
            </form>
          )}
        </div>

        <div className="lg:border-l lg:border-hairline lg:pl-12">
          <InfoRail />
        </div>
      </div>
    </section>
  );
}

function SuccessPanel({ onReset }: { onReset: () => void }) {
  return (
    <div
      role="status"
      className="mt-8 flex flex-col items-center gap-5 rounded-card border border-accent-fill px-8 py-16 text-center"
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full border border-accent-fill">
        <Check className="h-6 w-6 text-accent" strokeWidth={2} aria-hidden />
      </span>

      <h3 className="font-[family-name:var(--font-playfair)] text-2xl text-primary sm:text-3xl">
        Reservation Confirmed
      </h3>

      <p className="max-w-sm text-sm leading-relaxed text-muted">
        Thank you for choosing Aurora Bistro. {"We've"} received your request and {"we'll"} follow up shortly by
        phone or email to confirm the final details.
      </p>

      <button
        type="button"
        onClick={onReset}
        className="mt-2 text-xs font-medium uppercase tracking-[0.15em] text-accent underline
                   underline-offset-4 transition-colors hover:text-primary focus-visible:outline-2
                   focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Book another reservation
      </button>
    </div>
  );
}
