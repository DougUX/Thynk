// Shared settings for scroll-driven image reveals.
// A hard-edged wipe (clip-path) uncovers the frame from the bottom while the
// image inside settles from a slight zoom: a brutalist "shutter" rather than
// a soft fade. Components fall back to a plain fade under reduced motion.

export const REVEAL_EASE = [0.76, 0, 0.24, 1];

export const WIPE_HIDDEN = 'inset(100% 0% 0% 0%)';
export const WIPE_SHOWN = 'inset(0% 0% 0% 0%)';

export const wipeTransition = (delay = 0) => ({
  clipPath: { duration: 1.0, ease: REVEAL_EASE, delay },
  opacity: { duration: 0.4, delay },
});

export const settleTransition = (delay = 0) => ({
  duration: 1.4,
  ease: [0.22, 1, 0.36, 1],
  delay,
});
