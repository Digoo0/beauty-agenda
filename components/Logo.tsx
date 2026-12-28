import Link from 'next/link';
import { STUDIO } from '@/lib/config';

export function Logo({ href = '/', light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="group flex min-w-0 items-center gap-2 sm:gap-3" aria-label={`${STUDIO.name} — início`}>
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center min-[400px]:h-9 min-[400px]:w-9 rounded-full border font-serif text-lg italic transition ${
          light ? 'border-gold-300 text-gold-200' : 'border-gold-500 text-wine-700 group-hover:bg-wine-700 group-hover:text-cream-50'
        }`}
      >
        {STUDIO.name.charAt(0)}
      </span>
      <span className="min-w-0 leading-none">
        <span className={`block font-serif text-base leading-tight tracking-wide min-[400px]:text-lg sm:whitespace-nowrap sm:text-xl ${light ? 'text-cream-50' : 'text-wine-800'}`}>
          {STUDIO.name}
        </span>
        <span className={`mt-1 hidden whitespace-nowrap text-[10px] uppercase tracking-[0.3em] sm:block ${light ? 'text-gold-200' : 'text-gold-600'}`}>
          {STUDIO.tagline}
        </span>
      </span>
    </Link>
  );
}
