// About-only content (not shared with any other page, unlike CHEF in
// lib/data/chef.ts — see task-11 brief's data note). Icons are stored as
// string keys, resolved to lucide components in the consuming component,
// mirroring the STATS/StatBlock and SITE.socials/Footer pattern already used
// elsewhere in this codebase.
export const VALUES = [
  {
    icon: 'leaf',
    label: 'Quality Ingredients',
    body: 'We source only the finest and freshest ingredients to ensure exceptional taste.',
  },
  {
    icon: 'heart',
    label: 'Made with Love',
    body: 'Every dish is prepared with care, passion, and attention to detail.',
  },
  {
    icon: 'hospitality',
    label: 'Warm Hospitality',
    body: 'We treat every guest like family and create memories that last.',
  },
  {
    icon: 'sustainability',
    label: 'Sustainability',
    body: 'We care for our planet and support local farmers and sustainable practices.',
  },
] as const;

export const AWARDS = [
  { year: '2023', title: 'Best Fine Dining Restaurant', org: 'Food & Wine Awards' },
  { year: '2022', title: 'Chef of the Year', org: 'Culinary Excellence' },
  { year: '2021', title: 'Best Ambiance Design', org: 'Hospitality Awards' },
] as const;
