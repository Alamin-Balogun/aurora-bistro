import Image from 'next/image';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { StatBlock } from '@/components/ui/StatBlock';
import { STATS } from '@/lib/data/stats';

// The two photos sit inside a single fixed-aspect box so the ~30% overlap is
// contained by layout, not by luck: both images are absolutely positioned
// within `aspect-[6/5]`, so the offset can never collide with the copy
// column next to it or overflow past the section (verified in the taste
// pass at 390/768/1440). `ring-4 ring-bg` on the overlapping photo is the
// "hairline/ring to separate" the brief calls for — a bg-coloured ring reads
// as a frame gap between the two photos in both themes, since `--bg` is
// themed.
//
// The "Years of Excellence" stat swaps STATS' chef-hat icon for a leaf —
// see components/about/PassionSection's sibling AwardsAmbiance note is N/A,
// this is the landmine-2 deviation itself; STATS (Task 2) and StatBlock
// (Task 5) are reused as-is, only the icon passed to the first StatBlock
// differs from Home's StatsBar. Logged in PROGRESS.md.
export function PassionSection() {
  return (
    <section id="story" className="mx-auto max-w-[1200px] px-6 py-20">
      <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <div className="relative mx-auto aspect-[6/5] w-full max-w-md lg:max-w-none">
          <div className="absolute left-0 top-0 h-[76%] w-[78%] overflow-hidden rounded-card">
            <Image
              src="/images/scenes/storefront.jpg"
              alt="The Aurora Bistro storefront, lit at night"
              fill
              sizes="(min-width: 1024px) 30vw, 60vw"
              className="object-cover"
            />
          </div>
          <div className="absolute bottom-0 right-0 h-[55%] w-[58%] overflow-hidden rounded-card ring-4 ring-bg">
            <Image
              src="/images/scenes/plating-closeup.jpg"
              alt="A chef's hand plating a dish with tweezers"
              fill
              sizes="(min-width: 1024px) 18vw, 35vw"
              className="object-cover"
            />
          </div>
        </div>

        <div>
          <Eyebrow dashes="right">OUR STORY</Eyebrow>
          <h2 className="mt-4 font-[family-name:var(--font-playfair)] text-4xl leading-[1.15] text-primary md:text-5xl">
            Where Passion
            <br />
            <span className="italic text-accent">Meets Perfection</span>
          </h2>

          <p className="mt-6 max-w-lg text-sm leading-relaxed text-muted">
            Aurora Bistro was born from a simple belief - that exceptional food has the power to bring people
            together. Our chefs carefully select the finest ingredients from local artisans and around the world
            to create dishes that delight the senses.
          </p>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">
            From our warm hospitality to our thoughtfully curated ambiance, every detail is designed to make
            your experience truly special.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-y-8 sm:flex sm:flex-wrap sm:gap-x-10">
            {STATS.map((stat, index) => (
              <StatBlock
                key={stat.label}
                icon={index === 0 ? 'leaf' : stat.icon}
                value={stat.value}
                label={stat.label}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
