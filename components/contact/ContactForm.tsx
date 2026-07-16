'use client';

import { useState, type FormEvent } from 'react';
import { Check, Mail, Phone, ShieldCheck, SquarePen, Tag, User } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { validateContact } from '@/lib/validation';

const SUBJECT_OPTIONS = [
  'General Inquiry',
  'Reservation Question',
  'Private Event',
  'Feedback',
  'Other',
] as const;

// Local form-values shape. validateContact (lib/validation.ts, Task 12) only
// knows about {name, email, message} — phone and subject are optional per
// the brief's landmine 1 ("optional subject/phone"), so they're kept out of
// ContactValues entirely and just sliced out of `values` before validating,
// rather than widening the shared, tested validator's input type for two
// fields it never checks.
type FormValues = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
};

const EMPTY_VALUES: FormValues = { name: '', email: '', phone: '', subject: '', message: '' };

// Order matches the form's visual/tab order and is the order the submit
// handler walks to find the first invalid field to focus. Only the fields
// validateContact actually checks appear here (phone/subject never error).
const FIELD_ORDER: (keyof FormValues)[] = ['name', 'email', 'message'];

// Hydration-safety note (same reasoning as ReservationForm, see its own
// comment): `submitted` starts `false` identically on server and first
// client render, so there's no structural mismatch on first paint. Both the
// success-panel swap and "focus first invalid field" behaviour live
// exclusively inside handleSubmit/reset — event handlers that only ever run
// after a real user submit, never during render.
export function ContactForm() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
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
    const nextErrors = validateContact({ name: values.name, email: values.email, message: values.message });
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
    <div className="rounded-card border border-hairline bg-surface p-8 lg:p-10">
      <h2 className="font-[family-name:var(--font-playfair)] text-3xl leading-[1.15] text-primary sm:text-4xl">
        Send Us a Message
      </h2>
      <div aria-hidden className="mt-4 h-0.5 w-10 bg-accent" />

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
            hint="Optional"
            icon={Phone}
            type="tel"
            placeholder="Enter your phone number"
            autoComplete="tel"
            value={values.phone}
            onChange={(e) => update('phone', e.target.value)}
          />

          <Field
            id="subject"
            label="Subject"
            hint="Optional"
            icon={Tag}
            as="select"
            value={values.subject}
            onChange={(e) => update('subject', e.target.value)}
          >
            <option value="" disabled>Select a subject</option>
            {SUBJECT_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Field>

          <Field
            id="message"
            label="Message"
            icon={SquarePen}
            as="textarea"
            rows={5}
            placeholder="Tell us how we can help..."
            value={values.message}
            error={errors.message}
            onChange={(e) => update('message', e.target.value)}
            className="sm:col-span-2"
          />

          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" className="w-full justify-center">
              SEND MESSAGE
            </Button>
            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted">
              <ShieldCheck className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden />
              Your information is secure and will not be shared.
            </p>
          </div>
        </form>
      )}
    </div>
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
        Message Sent
      </h3>

      <p className="max-w-sm text-sm leading-relaxed text-muted">
        Thank you for reaching out to Aurora Bistro. {"We've"} received your message and {"we'll"} get back to
        you within 24 hours.
      </p>

      <button
        type="button"
        onClick={onReset}
        className="mt-2 text-xs font-medium uppercase tracking-[0.15em] text-accent underline
                   underline-offset-4 transition-colors hover:text-primary focus-visible:outline-2
                   focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Send another message
      </button>
    </div>
  );
}
