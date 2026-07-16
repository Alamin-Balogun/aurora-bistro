import { ReservationHero } from '@/components/reservations/ReservationHero';
import { ReservationForm } from '@/components/reservations/ReservationForm';
import { EventsBanner } from '@/components/reservations/EventsBanner';
import { Reveal } from '@/components/ui/Reveal';

// Three sections, each its own Reveal with a small stagger - same pattern as
// Home/Menu/About (see app/page.tsx, app/menu/page.tsx, app/about/page.tsx).
// InfoRail is not a top-level section here — it renders inside
// ReservationForm as the form panel's right-hand column (the reference
// shows one enclosing card for both), so it isn't wrapped separately.
export default function ReservationsPage() {
  return (
    <>
      <Reveal><ReservationHero /></Reveal>
      <Reveal delay={0.05}><ReservationForm /></Reveal>
      <Reveal delay={0.1}><EventsBanner /></Reveal>
    </>
  );
}
