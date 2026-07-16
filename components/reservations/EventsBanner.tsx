import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/Eyebrow';

// Hand-drawn line-art glyph — two clinking glasses with a couple of sparkle
// marks at the toast point. lucide-react 1.24.0 has no glasses/toast/cheers
// icon (checked node_modules/lucide-react/dist/esm/icons/), same gap that
// produced PinterestIcon and LaurelWreath. Purely decorative, aria-hidden.
function ClinkingGlasses(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <g transform="rotate(-18 40 58)">
        <path d="M28 20 L52 20 L44 54 A8 8 0 0 1 36 54 Z" />
        <line x1="40" y1="54" x2="40" y2="90" />
        <line x1="28" y1="98" x2="52" y2="98" />
        <line x1="40" y1="90" x2="40" y2="98" />
      </g>
      <g transform="rotate(18 80 58)">
        <path d="M68 20 L92 20 L84 54 A8 8 0 0 1 76 54 Z" />
        <line x1="80" y1="54" x2="80" y2="90" />
        <line x1="68" y1="98" x2="92" y2="98" />
        <line x1="80" y1="90" x2="80" y2="98" />
      </g>
      <path d="M60 10 L60 18 M56 14 L64 14" />
      <path d="M48 4 L48 9 M45.5 6.5 L50.5 6.5" />
    </svg>
  );
}

export function EventsBanner() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-10 lg:py-14">
      <div
        className="grid grid-cols-1 items-center gap-8 rounded-card border border-hairline bg-surface
                   p-8 lg:grid-cols-[220px_1fr_auto] lg:gap-10 lg:p-10"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-card lg:aspect-square lg:h-[180px] lg:w-[220px]">
          <Image
            src="/images/scenes/plating-closeup.jpg"
            alt="An elegantly plated dish, ready for a special celebration"
            fill
            sizes="(min-width: 1024px) 220px, 100vw"
            className="object-cover"
          />
        </div>

        <div>
          <Eyebrow dashes="left">CELEBRATING SOMETHING SPECIAL?</Eyebrow>
          <h2 className="mt-4 font-[family-name:var(--font-playfair)] text-3xl leading-[1.15] text-primary sm:text-4xl">
            Make It Even More Memorable
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
            From intimate celebrations to grand gatherings, we offer customized experiences to make your
            special moments truly unforgettable.
          </p>
          <div className="mt-6">
            <Button variant="secondary" href="/contact">CONTACT US FOR SPECIAL EVENTS</Button>
          </div>
        </div>

        <ClinkingGlasses className="hidden h-24 w-24 shrink-0 text-accent lg:block" />
      </div>
    </section>
  );
}
