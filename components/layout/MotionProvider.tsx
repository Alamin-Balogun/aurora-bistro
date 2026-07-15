'use client';

import { MotionConfig } from 'framer-motion';

// `MotionConfig` reads `matchMedia` and touches framer-motion's client-only
// internals, so it needs a 'use client' boundary. Isolating it in its own
// component keeps `app/layout.tsx` a server component instead of forcing the
// whole tree (fonts, metadata, etc.) to opt into the client bundle.
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
