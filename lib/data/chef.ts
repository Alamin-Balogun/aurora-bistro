// Canonical chef identity — Home's ChefSpotlight and About's ChefBio show the
// same person, so his name/title/bio/signature/quote live here once rather
// than being retyped on each page (task-11 brief, landmine 1).
export const CHEF = {
  name: 'Chef Alessandro Rossi',
  title: 'Executive Chef',
  bio:
    'With over 15 years of experience in Michelin-starred restaurants across Europe, Chef Alessandro brings ' +
    'artistry and passion to every plate.',
  signatureName: 'Alessandro Rossi',
  portrait: '/images/scenes/chef-portrait.jpg',
  quote:
    'Cooking is about emotion, creativity, and heart. My goal is to take you on a journey with every bite.',
} as const;
