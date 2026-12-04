// @ts-nocheck
'use client';
import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

const menuItems = [
  { name: 'WORK', href: '/work' },
  { name: 'ABOUT', href: '/about' },
  { name: 'CAPABILITIES', href: '/capabilities' },
  { name: 'LAB', href: '/lab' },
  { name: 'CONTACT', href: '/contact' },
];

export default function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 right-0 z-50 p-4 flex items-center space-x-4">
      {/* Logo */}
      <Link href="/" className="text-2xl font-bold tracking-widest text-white" aria-label="THYNK Home">
        THYNK
      </Link>

      {/* Menu toggle */}
      <button
        onClick={() => setOpen(!open)}
        className="text-white hover:text-thynkGreen focus:outline-none"
        aria-label={open ? 'Close menu' : 'Open menu'}
      >
        {open ? '✕' : '☰'}
      </button>

      {/* Animated overlay menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black bg-opacity-90 flex flex-col items-center justify-center space-y-6"
          >
            {menuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-4xl font-light text-white hover:text-thynkGreen"
                onClick={() => setOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            {/* Primary CTA */}
            <a
              href="/contact"
              className="mt-8 text-2xl font-medium text-thynkGreen hover:underline"
            >
              START A PROJECT ↗
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
