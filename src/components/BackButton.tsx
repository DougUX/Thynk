// @ts-nocheck
'use client';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

export default function BackButton({ href }: { href?: string }) {
  const router = useRouter();

  const handleClick = () => {
    if (href) {
      if (window.__thynkNavigate) window.__thynkNavigate(href);
      else router.push(href);
    } else {
      router.back();
    }
  };

  return (
    <motion.button
      onClick={handleClick}
      className="fixed left-8 md:left-16 z-40 flex items-center gap-2 group"
      style={{ top: '80px' }}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Go back"
    >
      {/* Arrow in green */}
      <svg
        width="12" height="12" viewBox="0 0 12 12"
        fill="none" xmlns="http://www.w3.org/2000/svg"
        className="transition-transform duration-300 group-hover:-translate-x-1"
      >
        <path
          d="M8 2L4 6L8 10"
          stroke="#03FFD1"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Label always green */}
      <span className="text-[10px] tracking-[0.3em] uppercase font-futura"
        style={{ color: '#03FFD1' }}>
        Back
      </span>
    </motion.button>
  );
}
