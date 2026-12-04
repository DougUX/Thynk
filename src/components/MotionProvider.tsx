// @ts-nocheck
'use client';
import { MotionConfig } from 'framer-motion';

/* Honour the visitor's "reduce motion" setting across every Framer Motion
   animation on the site (transforms are skipped, opacity fades remain). */
export default function MotionProvider({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
