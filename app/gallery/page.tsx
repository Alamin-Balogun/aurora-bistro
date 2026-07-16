import { GalleryHero } from '@/components/gallery/GalleryHero';
import { MasonryGrid } from '@/components/gallery/MasonryGrid';
import { InstagramStrip } from '@/components/gallery/InstagramStrip';
import { Reveal } from '@/components/ui/Reveal';

// Three sections, each its own Reveal with a small stagger — same pattern as
// Home/Menu/About/Reservations (see app/page.tsx etc.). MasonryGrid is one
// Reveal even though it internally composes GalleryFilter + the grid + the
// Lightbox: those three share client state (see MasonryGrid.tsx) and are
// visually one contiguous section in the reference, the same way
// MenuPreview's pills+grid are wrapped by a single Reveal on Home.
export default function GalleryPage() {
  return (
    <>
      <Reveal><GalleryHero /></Reveal>
      <Reveal delay={0.05}><MasonryGrid /></Reveal>
      <Reveal delay={0.1}><InstagramStrip /></Reveal>
    </>
  );
}
