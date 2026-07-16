// Pure, React-free validation logic. No imports from react/next so this
// unit-tests directly in node/jsdom without mounting any component — Task 14
// (Contact page) also depends on `validateContact` having this exact shape.

export type ReservationValues = {
  name: string;
  email: string;
  phone: string;
  guests: string;
  date: string;
  time: string;
  notes?: string;
};

export type ContactValues = {
  name: string;
  email: string;
  message: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

// Returns today's date as a local YYYY-MM-DD string. Deliberately built from
// getFullYear/getMonth/getDate (local calendar fields), never
// `toISOString()` (which is UTC) — the same trap the date-field check below
// avoids.
function todayLocalDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Compares the reservation date against "today" as plain YYYY-MM-DD strings.
// This sidesteps the classic timezone trap entirely: `new Date('2026-08-01')`
// parses as UTC midnight, which can read back as "yesterday" in
// negative-offset timezones once converted to local time for comparison.
// Lexicographic comparison of fixed-width YYYY-MM-DD strings sorts exactly
// the same as chronological order, with no Date object (and therefore no
// timezone) involved at all.
function isPastDate(dateStr: string): boolean {
  return dateStr < todayLocalDateString();
}

export function validateReservation(v: ReservationValues): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!v.name.trim()) {
    errors.name = 'Please enter your full name.';
  }

  if (!v.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!isValidEmail(v.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!v.phone.trim()) {
    errors.phone = 'Please enter your phone number.';
  }

  if (!v.guests.trim()) {
    errors.guests = 'Please select the number of guests.';
  }

  if (!v.date.trim()) {
    errors.date = 'Please select a date.';
  } else if (isPastDate(v.date)) {
    errors.date = 'Please choose a date that is not in the past.';
  }

  if (!v.time.trim()) {
    errors.time = 'Please select a time.';
  }

  // notes/Special Requests is intentionally optional — no check.

  return errors;
}

export function validateContact(v: ContactValues): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!v.name.trim()) {
    errors.name = 'Please enter your name.';
  }

  if (!v.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!isValidEmail(v.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!v.message.trim()) {
    errors.message = 'Please enter a message.';
  }

  return errors;
}
