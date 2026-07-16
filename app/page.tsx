import { Hero } from '@/components/home/Hero';
import { StatsBar } from '@/components/home/StatsBar';
import { FeaturedDishes } from '@/components/home/FeaturedDishes';
import { StorySection } from '@/components/home/StorySection';
import { MenuPreview } from '@/components/home/MenuPreview';
import { ChefSpotlight } from '@/components/home/ChefSpotlight';
import { Testimonials } from '@/components/home/Testimonials';
import { CtaBanner } from '@/components/home/CtaBanner';
import { Reveal } from '@/components/ui/Reveal';

// Eight Reveals total: Hero, StatsBar, FeaturedDishes, StorySection,
// MenuPreview, ChefSpotlight, Testimonials, CtaBanner. ChefSpotlight and
// Testimonials are each wrapped individually (rather than one Reveal around
// the whole row) so they animate in as two independent pieces while still
// sharing one grid row for layout — Reveal has no className prop to carry a
// col-span, and a motion.div grid child stretches to fill its track by
// default, so two top-level grid tracks (one per Reveal) is enough; the
// chef/portrait split lives one level deeper, inside ChefSpotlight itself.
export default function Home() {
  return (
    <>
      <Reveal><Hero /></Reveal>
      <Reveal delay={0.05}><StatsBar /></Reveal>
      <Reveal delay={0.1}><FeaturedDishes /></Reveal>
      <Reveal delay={0.1}><StorySection /></Reveal>
      <Reveal delay={0.1}><MenuPreview /></Reveal>

      <section
        className="mx-auto grid max-w-[1200px] grid-cols-1 gap-12 px-6 py-20
                   lg:grid-cols-[1.4fr_1fr] lg:items-center"
      >
        <Reveal delay={0.1}><ChefSpotlight /></Reveal>
        <Reveal delay={0.15}><Testimonials /></Reveal>
      </section>

      <Reveal delay={0.1}><CtaBanner /></Reveal>
    </>
  );
}
