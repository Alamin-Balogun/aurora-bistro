import { MenuHero } from '@/components/menu/MenuHero';
import { CategoryTabs } from '@/components/menu/CategoryTabs';
import { CategorySection } from '@/components/menu/CategorySection';
import { MenuCta } from '@/components/menu/MenuCta';
import { Reveal } from '@/components/ui/Reveal';
import { CATEGORY_ORDER } from '@/lib/data/menu';

// CategoryTabs is deliberately NOT wrapped in a Reveal. It's sticky, and
// Reveal's `initial={{ y: 16 }}` applies a transform to its motion.div
// wrapper for the short window before whileInView resolves — stacking a
// transformed ancestor on top of a `position: sticky` element the moment it
// mounts (it's above the fold, so it enters view almost immediately) is an
// unnecessary risk for a persistent nav-like control that isn't "content"
// in the reveal-on-scroll sense. Same treatment Navbar gets on every page.
export default function MenuPage() {
  return (
    <>
      <Reveal>
        <MenuHero />
      </Reveal>

      <CategoryTabs />

      {CATEGORY_ORDER.map((category, index) => (
        <Reveal key={category} delay={index === 0 ? 0 : 0.05}>
          <CategorySection category={category} />
        </Reveal>
      ))}

      <Reveal delay={0.1}>
        <MenuCta />
      </Reveal>
    </>
  );
}
