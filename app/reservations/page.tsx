import { ReservationHero } from '@/components/reservations/ReservationHero';
import { ReservationForm } from '@/components/reservations/ReservationForm';
import { EventsBanner } from '@/components/ui/EventsBanner';
import { Reveal } from '@/components/ui/Reveal';

// Three sections, each its own Reveal with a small stagger - same pattern as
// Home/Menu/About (see app/page.tsx, app/menu/page.tsx, app/about/page.tsx).
// InfoRail is not a top-level section here — it renders inside
// ReservationForm as the form panel's right-hand column (the reference
// shows one enclosing card for both), so it isn't wrapped separately.
//
// EventsBanner moved to components/ui/EventsBanner.tsx (Task 14, generalized
// with props so Contact's private-events banner can reuse the same layout
// with its own copy) — this page repoints to the new location and passes
// back its original Task 12 copy/image unchanged.
export default function ReservationsPage() {
  return (
    <>
      <Reveal><ReservationHero /></Reveal>
      <Reveal delay={0.05}><ReservationForm /></Reveal>
      <Reveal delay={0.1}>
        <EventsBanner
          eyebrow="CELEBRATING SOMETHING SPECIAL?"
          heading="Make It Even More Memorable"
          body="From intimate celebrations to grand gatherings, we offer customized experiences to make your special moments truly unforgettable."
          ctaLabel="CONTACT US FOR SPECIAL EVENTS"
          ctaHref="/contact"
          image={{
            src: '/images/scenes/plating-closeup.jpg',
            alt: 'An elegantly plated dish, ready for a special celebration',
          }}
        />
      </Reveal>
    </>
  );
}
