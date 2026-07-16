import { ContactHero } from '@/components/contact/ContactHero';
import { InfoBar } from '@/components/contact/InfoBar';
import { ContactMain } from '@/components/contact/ContactMain';
import { EventsBanner } from '@/components/ui/EventsBanner';
import { Reveal } from '@/components/ui/Reveal';
import { SITE } from '@/lib/data/site';

// Four Reveal-wrapped sections, same stagger pattern as Home/Menu/About/
// Reservations (see those app/*/page.tsx files). ContactForm and MapCard
// are paired inside ContactMain (one Reveal) the same way ReservationForm
// pairs with InfoRail — they read as a single row in the reference, not two
// independently-revealing sections.
//
// Private-events banner CTA: chosen `mailto:${SITE.email}` over `/contact`
// (the brief offers either). This page already IS /contact — linking a
// contact page's own CTA back to itself would be a no-op self-link, so a
// direct mailto (canonical SITE.email, same address the InfoBar/Footer use)
// gets a visitor with a private-event question actually one step closer to
// reaching the team. Logged in PROGRESS.md per the brief's "pick one and
// note it" instruction.
export default function ContactPage() {
  return (
    <>
      <Reveal><ContactHero /></Reveal>
      <Reveal delay={0.05}><InfoBar /></Reveal>
      <Reveal delay={0.1}><ContactMain /></Reveal>
      <Reveal delay={0.15}>
        <EventsBanner
          eyebrow="PRIVATE EVENTS & SPECIAL OCCASIONS"
          heading="Planning Something Special?"
          body="From intimate gatherings to grand celebrations, we'll help you create unforgettable memories."
          ctaLabel="CONTACT OUR EVENTS TEAM"
          ctaHref={`mailto:${SITE.email}`}
          image={{
            src: '/images/scenes/plating-closeup.jpg',
            alt: 'An elegantly plated dish, ready for a special occasion',
          }}
        />
      </Reveal>
    </>
  );
}
