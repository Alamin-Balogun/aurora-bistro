import { ContactForm } from './ContactForm';
import { MapCard } from './MapCard';

// Two-column row pairing ContactForm and MapCard, the same way
// ReservationForm pairs the reservation form with InfoRail (see
// components/reservations/ReservationForm.tsx) — one Reveal wraps this
// whole row in app/contact/page.tsx rather than each column getting its own,
// since the two are visually one row and should fade in together.
export function ContactMain() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-10 lg:py-14">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-stretch">
        <ContactForm />
        <MapCard />
      </div>
    </section>
  );
}
