'use client';

import { motion } from 'framer-motion';

// Always renders the same element (motion.div) on server and client — never
// branch on useReducedMotion() here. It resolves its media query
// synchronously during render (no window on the server, so SSR always sees
// `false`), so an early-return to a different element type is a structural
// hydration mismatch for exactly the reduced-motion visitors it's meant to
// protect.
//
// Reduced motion is handled by two cooperating pieces, neither of which
// branches at render time: `<MotionConfig reducedMotion="user">` in
// app/layout.tsx stops the y value being tweened, and the `[data-reveal]`
// rule in globals.css neutralises the static `initial` offset that
// MotionConfig leaves behind. The opacity fade survives both.
export function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      data-reveal
      data-testid="reveal"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
