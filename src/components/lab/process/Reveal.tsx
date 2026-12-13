// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import LoopVideo from '../../work/LoopVideo';
import { WIPE_HIDDEN, WIPE_SHOWN, wipeTransition, settleTransition } from '../../scrollReveal';

/*
  A framed image that wipes up from the bottom when it scrolls into view,
  while the photo inside settles from a slight zoom (the site's shared
  "shutter" reveal). Pass `video` to play a muted looping clip in the
  frame instead, with `src` as its poster. Under Reduce Motion it simply appears: `initial` stays
  the same on server and client, only the transition changes.
*/
export function RevealImage({
  src,
  alt,
  label,
  className = '',
  imgClassName = 'object-cover',
  delay = 0,
  video,
}: {
  src: string;
  video?: string;
  alt: string;
  label?: string;
  className?: string;
  imgClassName?: string;
  delay?: number;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const reduce = useReducedMotion();

  return (
    <motion.figure
      ref={ref}
      className={`relative overflow-hidden bg-[#08080a] border border-white/10 ${className}`}
      initial={{ clipPath: WIPE_HIDDEN }}
      animate={inView ? { clipPath: WIPE_SHOWN } : {}}
      transition={reduce ? { duration: 0 } : wipeTransition(delay)}
    >
      <motion.div
        className="w-full h-full"
        initial={{ scale: 1.12 }}
        animate={inView ? { scale: 1 } : {}}
        transition={reduce ? { duration: 0 } : settleTransition(delay)}
      >
        {video ? (
          <LoopVideo src={video} poster={src} label={alt} className={`w-full h-full ${imgClassName}`} />
        ) : (
          <img src={src} alt={alt} loading="lazy" className={`w-full h-full ${imgClassName}`} />
        )}
      </motion.div>
      {label && (
        <figcaption className="absolute left-0 bottom-0 bg-black text-white/75 font-futura text-[10px] tracking-[0.3em] uppercase px-3 py-2">
          {label}
        </figcaption>
      )}
    </motion.figure>
  );
}

/* Text block that rises into place once. */
export function RevealText({ children, className = '', delay = 0, as = 'div' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduce = useReducedMotion();
  const Tag = motion[as] || motion.div;

  return (
    <Tag
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={reduce ? { duration: 0 } : { duration: 0.9, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </Tag>
  );
}
