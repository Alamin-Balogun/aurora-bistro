export type GalleryTag = 'food' | 'interior' | 'drinks' | 'events';

export type GalleryItem = {
  src: string;
  alt: string;
  tag: GalleryTag;
  span?: 'tall';
};

/**
 * The Gallery grid reuses existing dish/scene photography (Task 13's brief:
 * "Never generate images") — there was never a bespoke 12-shot gallery photo
 * set produced for this project, so several tiles below intentionally reuse
 * the same file under a different, still-accurate, alt/tag pairing:
 *
 * - The reference's "bar" tile (row 2, col 3 — shelves of bottles behind a
 *   counter) has no dedicated asset. `interior-dining.jpg` fills that slot,
 *   per the brief's explicit instruction. Logged in PROGRESS.md.
 * - `interior-palms.jpg` is reused three times (twice tagged `interior`,
 *   once tagged `events`) because the brief's own Assets section lists it
 *   under BOTH categories ("Interior: ...interior-palms..." and "Events:
 *   cta-table, interior-palms (candlelit table settings)") — there is only
 *   one such photo on disk.
 *
 * Items 1-12 below are ordered to match docs/references/gallery.png's 4x3
 * grid reading order (left-to-right, top-to-bottom) for a pixel-faithful
 * "All" view. Items 13-15 are additional entries (within the brief's 12-15
 * range) appended after the reference's visible set so every filter —
 * including Drinks and Events, which the reference itself only shows once
 * each — has more than one result to narrow to/from.
 */
export const GALLERY: GalleryItem[] = [
  { src: '/images/dishes/salmon.jpg', tag: 'food',
    alt: 'Pan-seared salmon fillet plated with asparagus and herb butter' },
  { src: '/images/scenes/interior-dining.jpg', tag: 'interior',
    alt: 'The main dining room at Aurora Bistro, framed art and warm pendant lighting' },
  { src: '/images/dishes/lava-cake.jpg', tag: 'food',
    alt: 'Warm chocolate lava cake with a molten center and vanilla ice cream' },
  { src: '/images/scenes/interior-palms.jpg', tag: 'interior',
    alt: 'An intimate candlelit table set with wine glasses' },
  { src: '/images/dishes/truffle-pasta.jpg', tag: 'food',
    alt: 'Creamy truffle pasta with wild mushrooms and shaved parmesan' },
  { src: '/images/scenes/interior-dining.jpg', tag: 'interior',
    alt: 'The bar area at Aurora Bistro, softly lit for evening service' },
  { src: '/images/dishes/cocktail.jpg', tag: 'drinks',
    alt: 'Signature cocktail garnished with fresh berries and mint' },
  { src: '/images/scenes/storefront.jpg', tag: 'interior',
    alt: "Aurora Bistro's storefront entrance, glowing at night" },
  { src: '/images/dishes/lamb-chops.jpg', tag: 'food',
    alt: 'Grilled lamb chops with rosemary garlic sauce and baby carrots' },
  { src: '/images/scenes/interior-palms.jpg', tag: 'interior',
    alt: 'Lounge seating tucked beneath hanging palm greenery' },
  { src: '/images/dishes/cheesecake.jpg', tag: 'food',
    alt: 'New York cheesecake topped with berry compote' },
  { src: '/images/scenes/cta-table.jpg', tag: 'events',
    alt: 'A candlelit long table strung with lights, set for a private dinner event' },
  { src: '/images/dishes/ribeye.jpg', tag: 'food',
    alt: 'Grilled ribeye steak with garlic butter and roasted vegetables' },
  { src: '/images/dishes/red-wine.jpg', tag: 'drinks',
    alt: 'A glass of full-bodied red wine' },
  { src: '/images/scenes/interior-palms.jpg', tag: 'events',
    alt: 'A candlelit table setting styled for an evening celebration' },
];

/** Canonical filter order + labels — single source of truth for GalleryFilter. */
export const GALLERY_FILTERS: ReadonlyArray<{ key: GalleryTag | 'all'; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'food', label: 'Food' },
  { key: 'interior', label: 'Interior' },
  { key: 'drinks', label: 'Drinks' },
  { key: 'events', label: 'Events' },
];
