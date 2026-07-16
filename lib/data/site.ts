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
  address: { line1: '24 Adeola Odeku Street', line2: 'Victoria Island, Lagos' },
  phone: '+234 1 460 5000',
  email: 'info@aurorabistro.ng',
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
