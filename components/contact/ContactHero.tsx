import Image from 'next/image';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { GoldDivider } from '@/components/ui/GoldDivider';

// Structurally mirrors ReservationHero/AboutHero: text column left, photo
// column right, side by side (never overlapping) inside the page's
// max-w-[1200px] grid. No scrim needed for the same reason those two heroes
// need none — text never sits on top of the photo, so there's nothing for a
// scrim to protect (unlike Home's/Menu's full-bleed-background heroes,
// which do need the verified scrim fix, see components/home/Hero.tsx).
export function ContactHero() {
  return (
    <section className="relative isolate overflow-hidden">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-6 py-20 lg:grid-cols-2 lg:gap-16 lg:py-28">
        <div>
          <Eyebrow dashes="left">CONTACT US</Eyebrow>

          <h1 className="mt-5 font-[family-name:var(--font-playfair)] text-5xl leading-[1.1] sm:text-6xl">
            <span className="text-primary">{"We'd Love to"}</span>
            <br />
            <span className="italic text-accent">Hear From You</span>
          </h1>

          <GoldDivider className="mt-8 max-w-xs" />

          <p className="mt-8 max-w-md text-base leading-relaxed text-muted">
            Have a question, special request, or need assistance? Our team is here to help make your experience
            exceptional.
          </p>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-card lg:aspect-auto lg:h-[520px]">
          <Image
            src="/images/scenes/storefront.jpg"
            alt="The illuminated Aurora Bistro storefront entrance at night"
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
