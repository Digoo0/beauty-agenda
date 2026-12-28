import Link from 'next/link';
import { STUDIO } from '@/lib/config';

export function Logo({ href = '/', light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="group flex items-center gap-3" aria-label={`${STUDIO.name} — início`}>
      <span
        className={`grid h-9 w-9 place-items-center rounded-full border font-serif text-lg italic transition ${
          light ? 'border-gold-300 text-gold-200' : 'border-gold-500 text-wine-700 group-hover:bg-wine-700 group-hover:text-cream-50'
        }`}
      >
        {STUDIO.name.charAt(0)}
      </span>
      <span className="leading-none">
        <span className={`block whitespace-nowrap font-serif text-xl tracking-wide ${light ? 'text-cream-50' : 'text-wine-800'}`}>
          {STUDIO.name}
        </span>
        <span className={`mt-1 hidden whitespace-nowrap text-[10px] uppercase tracking-[0.3em] sm:block ${light ? 'text-gold-200' : 'text-gold-600'}`}>
          {STUDIO.tagline}
        </span>
      </span>
    </Link>
  );
}
