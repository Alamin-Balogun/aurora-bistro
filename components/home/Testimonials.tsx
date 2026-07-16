'use client';

import { useId, useState, type KeyboardEvent } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { TESTIMONIALS } from '@/lib/data/testimonials';

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const panelId = useId();
  const count = TESTIMONIALS.length;
  const testimonial = TESTIMONIALS[index];

  function go(next: number) {
    setIndex(((next % count) + count) % count);
  }

  // Roving-tabindex arrow-key navigation, per the tablist pattern implied by
  // giving the dots role="tablist"/role="tab" below.
  function onDotsKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
  }

  return (
    <div>
      <Eyebrow dashes="left">WHAT OUR GUESTS SAY</Eyebrow>
      <h2 className="mt-4 font-[family-name:var(--font-playfair)] text-3xl text-primary sm:text-4xl">
        Unforgettable Moments
      </h2>

      <div id={panelId} role="tabpanel" aria-live="polite" className="mt-6">
        <p className="text-base italic leading-relaxed text-muted">{`“${testimonial.quote}”`}</p>

        <div className="mt-6 flex items-center gap-4">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
            <Image
              src={testimonial.avatar}
              alt={testimonial.name}
              fill
              sizes="48px"
              className="object-cover"
            />
          </div>
          <div>
            <p className="font-medium text-primary">{testimonial.name}</p>
            <div className="mt-1 flex items-center gap-0.5" role="img" aria-label={`${testimonial.stars} out of 5 stars`}>
              {Array.from({ length: testimonial.stars }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-accent text-accent" aria-hidden />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center gap-6">
        <button
          type="button"
          aria-label="Previous testimonial"
          onClick={() => go(index - 1)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-primary
                     transition-colors hover:border-accent-fill focus-visible:outline-2
                     focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
        </button>

        <div role="tablist" aria-label="Testimonials" onKeyDown={onDotsKeyDown} className="flex items-center gap-1">
          {TESTIMONIALS.map((t, i) => (
            <button
              key={t.name}
              role="tab"
              id={`testimonial-tab-${i}`}
              aria-selected={i === index}
              aria-controls={panelId}
              tabIndex={i === index ? 0 : -1}
              onClick={() => setIndex(i)}
              aria-label={`Testimonial ${i + 1} of ${count}`}
              className="flex h-6 w-6 items-center justify-center rounded-full focus-visible:outline-2
                         focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span
                aria-hidden
                className={`h-2 w-2 rounded-full transition-colors ${i === index ? 'bg-accent-fill' : 'bg-hairline'}`}
              />
            </button>
          ))}
        </div>

        <button
          type="button"
          aria-label="Next testimonial"
          onClick={() => go(index + 1)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-primary
                     transition-colors hover:border-accent-fill focus-visible:outline-2
                     focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ChevronRight className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
