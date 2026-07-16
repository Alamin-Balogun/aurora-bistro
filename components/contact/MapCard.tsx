import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { SITE } from '@/lib/data/site';
import { directionsHref } from '@/lib/directions';

const STREETS_H = [40, 110, 180, 250, 320, 390, 460, 530, 600];
const STREETS_V = [60, 150, 240, 330, 420, 510, 600, 690, 780];

// Hand-built, decorative, aria-hidden stylized city map — NOT a live map
// embed (spec §9 forbids external map tiles; this makes zero network
// requests). A dark base, a hairline street grid rotated ~20° inside its own
// <g>, two muted-green park blocks, three upright (unrotated, so they stay
// legible) neighborhood labels, and a single large gold pin at the
// restaurant's approximate position. Fixed dark/white/green values are used
// throughout rather than the light/dark theme tokens — like Gallery's
// Lightbox (see PROGRESS.md), this is a self-contained atmospheric graphic,
// not page chrome, and it needs to read as a "night map" regardless of which
// theme the rest of the site is in. The only theme-aware colour is the pin,
// which uses `fill-accent-fill` — safe here specifically because it's a
// SHAPE fill, not text (the accent-fill-as-text trap this project keeps
// flagging elsewhere doesn't apply to a decorative pin icon).
function CityMap(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 600 600" fill="none" aria-hidden {...props}>
      <rect width="600" height="600" fill="#111111" />

      <g transform="rotate(20 300 300)" opacity="0.9">
        {STREETS_H.map((y) => (
          <line key={`h-${y}`} x1="-100" y1={y} x2="700" y2={y} stroke="#FFFFFF" strokeOpacity="0.08" strokeWidth="2" />
        ))}
        {STREETS_V.map((x) => (
          <line key={`v-${x}`} x1={x} y1="-100" x2={x} y2="700" stroke="#FFFFFF" strokeOpacity="0.08" strokeWidth="2" />
        ))}

        {/* A couple of slightly bolder avenues for depth. */}
        <line x1="-100" y1="250" x2="700" y2="250" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="3.5" />
        <line x1="330" y1="-100" x2="330" y2="700" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="3.5" />

        {/* Park blocks. */}
        <rect x="-40" y="20" width="150" height="110" rx="6" fill="#2A4A38" opacity="0.7" />
        <rect x="60" y="470" width="130" height="150" rx="6" fill="#2A4A38" opacity="0.7" />
      </g>

      {/* Neighborhood labels — deliberately outside the rotated group so text
          stays upright and legible. */}
      <text x="70" y="120" fill="#FFFFFF" fillOpacity="0.55" fontSize="15" fontWeight="600" letterSpacing="2">
        CHELSEA
      </text>
      <text x="360" y="330" fill="#FFFFFF" fillOpacity="0.55" fontSize="14" fontWeight="600" letterSpacing="1.5">
        UNION DISTRICT
      </text>
      {/* Kept above y≈400: the "Visit Us" card overlays roughly the bottom
          third of this SVG (absolute inset-x-6 bottom-6), so a label placed
          any lower is invisible behind an opaque card, not just crowded. */}
      <text x="70" y="380" fill="#FFFFFF" fillOpacity="0.55" fontSize="14" fontWeight="600" letterSpacing="1.5">
        GRAMERCY PARK
      </text>

      {/* Pin, centered on the restaurant's approximate position. */}
      <g transform="translate(300 268)">
        <ellipse cx="0" cy="46" rx="18" ry="5" fill="#000000" opacity="0.35" />
        <path
          d="M0 -46 C24 -46 42 -28 42 -4 C42 26 0 46 0 46 C0 46 -42 26 -42 -4 C-42 -28 -24 -46 0 -46 Z"
          className="fill-accent-fill"
        />
        <circle cx="0" cy="-4" r="15" fill="#111111" />
      </g>
    </svg>
  );
}

// Overlays a "Visit Us" card on the lower portion of the map — an opaque
// bg-surface panel (not translucent over the SVG), so its text meets the
// same AA pairing tests/unit/contrast.test.ts already proves in both
// themes; no new contrast verification needed. The real, screen-reader
// reachable address lives here (and in InfoBar) — the map graphic above is
// aria-hidden.
export function MapCard() {
  const href = directionsHref();

  return (
    <div className="relative h-[420px] overflow-hidden rounded-card border border-hairline sm:h-[480px] lg:h-full lg:min-h-[560px]">
      <CityMap className="absolute inset-0 h-full w-full" />

      <div className="absolute inset-x-6 bottom-6 flex gap-4 rounded-card bg-surface p-4 shadow-lg sm:inset-x-8 sm:bottom-8">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md sm:h-24 sm:w-24">
          <Image
            src="/images/scenes/interior-dining.jpg"
            alt="The Aurora Bistro dining room"
            fill
            sizes="96px"
            className="object-cover"
          />
        </div>

        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-accent">Visit Us</p>
          <p className="mt-1.5 font-[family-name:var(--font-playfair)] text-lg leading-tight text-primary">
            Aurora Bistro
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {SITE.address.line1}, {SITE.address.line2}
          </p>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.1em]
                       text-accent transition-colors hover:text-primary focus-visible:outline-2
                       focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Get Directions
            <ArrowRight className="h-3 w-3" aria-hidden />
          </a>
        </div>
      </div>
    </div>
  );
}
