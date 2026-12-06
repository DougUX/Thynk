// @ts-nocheck
'use client';

import { usePathname } from 'next/navigation';

// Doug's WhatsApp: +44 7497 392319 (dialled from the UK as 00447497392319).
export const WHATSAPP_NUMBER_DISPLAY = '+44 7497 392319';
export const WHATSAPP_URL =
  'https://wa.me/447497392319?text=' + encodeURIComponent('Hi Doug, I found THYNK and would like to talk about a project.');

/* The WhatsApp glyph (speech bubble with handset), single path, inherits currentColor. */
export function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

/*
  Floating WhatsApp button: a hard-edged black square with a white border,
  bottom-right on every page. Teal on hover/focus (interaction colour).
  Hidden on /contact, which carries its own WhatsApp block.
*/
export function WhatsAppFloat() {
  const pathname = usePathname() || '';
  if (pathname.startsWith('/contact')) return null;

  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Message Doug on WhatsApp, ${WHATSAPP_NUMBER_DISPLAY}`}
      title="WhatsApp Doug"
      className="group fixed z-40 right-4 bottom-4 sm:right-6 sm:bottom-6 md:right-8 md:bottom-8 flex items-center gap-0 bg-black border border-white/70 text-white shadow-[4px_4px_0_0_rgba(255,255,255,0.25)] hover:border-thynkGreen hover:text-thynkGreen hover:shadow-[4px_4px_0_0_#03FFD1] focus-visible:outline-none focus-visible:border-thynkGreen focus-visible:text-thynkGreen transition-colors duration-200"
    >
      <span className="flex items-center justify-center w-12 h-12">
        <WhatsAppIcon className="w-[22px] h-[22px]" />
      </span>
      <span className="hidden md:block max-w-0 overflow-hidden whitespace-nowrap font-futura text-[10px] tracking-[0.3em] uppercase group-hover:max-w-[12rem] group-hover:pr-4 group-focus-visible:max-w-[12rem] group-focus-visible:pr-4 transition-[max-width,padding] duration-300 motion-reduce:transition-none">
        WhatsApp Doug
      </span>
    </a>
  );
}
