import { SITE } from '@/lib/data/site';

// Builds a Google Maps search deep-link from SITE's canonical address.
// This is an outbound link a visitor clicks (ordinary browser navigation on
// click) — it is NOT an embed and the page itself makes no network request
// to any map provider on load, so it doesn't run afoul of spec §9's "no
// external map tiles" rule (that rule is about MapCard's decorative SVG,
// which stays a hand-built, aria-hidden shape). Shared by InfoBar's
// "Get Directions" link and MapCard's "Visit Us" card so the same URL isn't
// hand-built twice from SITE.address.
export function directionsHref(): string {
  const query = `${SITE.address.line1}, ${SITE.address.line2}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
