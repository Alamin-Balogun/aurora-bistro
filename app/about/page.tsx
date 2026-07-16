import { AboutHero } from '@/components/about/AboutHero';
import { PassionSection } from '@/components/about/PassionSection';
import { ChefBio } from '@/components/about/ChefBio';
import { ValuesGrid } from '@/components/about/ValuesGrid';
import { AwardsAmbiance } from '@/components/about/AwardsAmbiance';
import { Reveal } from '@/components/ui/Reveal';

// Five sections, each its own Reveal with a small stagger - same pattern as
// Home/Menu (see app/page.tsx, app/menu/page.tsx).
export default function AboutPage() {
  return (
    <>
      <Reveal><AboutHero /></Reveal>
      <Reveal delay={0.05}><PassionSection /></Reveal>
      <Reveal delay={0.1}><ChefBio /></Reveal>
      <Reveal delay={0.1}><ValuesGrid /></Reveal>
      <Reveal delay={0.1}><AwardsAmbiance /></Reveal>
    </>
  );
}
