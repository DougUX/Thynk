// @ts-nocheck
'use client';
import { MotionConfig } from 'framer-motion';

/* Doug's call (Dec 2026): the site plays its full motion for everyone, so
   desktops with "Reduce motion" turned on look the same as phones. */
export default function MotionProvider({ children }) {
  return <MotionConfig reducedMotion="never">{children}</MotionConfig>;
}
