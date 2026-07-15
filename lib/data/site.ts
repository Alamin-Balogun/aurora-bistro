export const SITE = {
  blurb:
    'Fine dining, exceptional service, and unforgettable moments. Welcome to Aurora Bistro.',
  hours: [
    { days: 'Monday - Thursday', time: '11:00 AM - 10:00 PM' },
    { days: 'Friday - Saturday', time: '11:00 AM - 11:00 PM' },
    { days: 'Sunday', time: '10:00 AM - 10:00 PM' },
  ],
  socials: [
    { name: 'Facebook', href: '#' },
    { name: 'Instagram', href: '#' },
    { name: 'Twitter', href: '#' },
    { name: 'Pinterest', href: '#' },
  ],
  address: { line1: '123 Aurora Street', line2: 'New York, NY 10001' },
  phone: '+1 (212) 555-7890',
  email: 'info@aurorabistro.com',
  phoneHours: 'Mon - Sun: 10AM - 10PM',
  quickLinks: [
    { label: 'Home', href: '/' },
    { label: 'Menu', href: '/menu' },
    { label: 'About', href: '/about' },
    { label: 'Gallery', href: '/gallery' },
    { label: 'Reservations', href: '/reservations' },
    { label: 'Contact', href: '/contact' },
  ],
} as const;
