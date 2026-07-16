import { describe, it, expect } from 'vitest';
import { validateReservation, type ReservationValues } from '@/lib/validation';

const valid: ReservationValues = {
  name: 'Jane Doe',
  email: 'jane@example.com',
  phone: '+234 802 555 0100',
  guests: '2',
  date: '2026-08-01',
  time: '7:00 PM',
  notes: '',
};

describe('validateReservation', () => {
  it('accepts a fully valid reservation', () => {
    expect(validateReservation(valid)).toEqual({});
  });

  it('requires a name', () => {
    const errors = validateReservation({ ...valid, name: '   ' });
    expect(errors.name).toBeTruthy();
  });

  it('rejects a malformed email', () => {
    const errors = validateReservation({ ...valid, email: 'not-an-email' });
    expect(errors.email).toBeTruthy();
  });

  it('rejects a past date', () => {
    const errors = validateReservation({ ...valid, date: '2020-01-01' });
    expect(errors.date).toBeTruthy();
  });

  it('treats special requests/notes as optional', () => {
    const errors = validateReservation({ ...valid, notes: undefined });
    expect(errors.notes).toBeUndefined();
  });

  it('requires a number of guests', () => {
    const errors = validateReservation({ ...valid, guests: '' });
    expect(errors.guests).toBeTruthy();
  });
});
