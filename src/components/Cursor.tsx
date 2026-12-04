// @ts-nocheck
'use client';
import { useEffect, useRef, useState } from 'react';

type CursorState = 'default' | 'view' | 'play' | 'drag' | 'next';
const STATES = ['view', 'play', 'drag', 'next'];
const LABELS = { default: '', view: 'VIEW', play: 'PLAY', drag: 'DRAG', next: 'NEXT' };

/*
  Custom reticle. Position is written straight to the element's style
  (no React re-render per mousemove), and the state is read from the
  closest [data-cursor] ancestor so nested children keep the label.
  Only rendered on devices with a fine pointer.
*/
export const Cursor = () => {
  const [enabled, setEnabled] = useState(false);
  const [state, setState] = useState<CursorState>('default');
  const elRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setEnabled(mq.matches);
    const onChange = (e) => setEnabled(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const move = (e: MouseEvent) => {
      const el = elRef.current;
      if (el) {
        el.style.left = `${e.clientX}px`;
        el.style.top = `${e.clientY}px`;
      }
    };
    const over = (e: MouseEvent) => {
      const host = (e.target as HTMLElement)?.closest?.('[data-cursor]');
      const attr = host?.getAttribute('data-cursor');
      setState(attr && STATES.includes(attr) ? (attr as CursorState) : 'default');
    };
    window.addEventListener('mousemove', move, { passive: true });
    window.addEventListener('mouseover', over, { passive: true });
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseover', over);
    };
  }, [enabled]);

  if (!enabled) return null;

  const label = LABELS[state];
  return (
    <div
      ref={elRef}
      aria-hidden="true"
      className={`custom-cursor ${state}`}
      style={{ left: '-100px', top: '-100px' }}
    >
      {label && <span className="cursor-label">{label}</span>}
    </div>
  );
};
