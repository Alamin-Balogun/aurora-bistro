import { describe, it, expect } from 'vitest';
import { SITE } from '@/lib/data/site';

describe('canonical site data', () => {
  it('uses the Mon-Thu hours variant', () => {
    expect(SITE.hours).toEqual([
      { days: 'Monday - Thursday', time: '11:00 AM - 10:00 PM' },
      { days: 'Friday - Saturday', time: '11:00 AM - 11:00 PM' },
      { days: 'Sunday', time: '10:00 AM - 10:00 PM' },
    ]);
  });

  it('uses Pinterest, not TikTok', () => {
    const names = SITE.socials.map((s) => s.name);
    expect(names).toContain('Pinterest');
    expect(names).not.toContain('TikTok');
  });

  it('uses the canonical blurb', () => {
    expect(SITE.blurb).toBe(
      'Fine dining, exceptional service, and unforgettable moments. Welcome to Aurora Bistro.'
    );
  });
});
