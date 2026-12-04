'use client';
import { usePathname } from 'next/navigation';
import WaterRipple from './AuroraCanvas';

// Pages where the water ripple should NOT appear
const EXCLUDED = ['/lab', '/work/velvora'];

export default function ConditionalRipple() {
  const pathname = usePathname();
  if (EXCLUDED.some(p => pathname.startsWith(p))) return null;
  return <WaterRipple />;
}
