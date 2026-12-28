import Link from 'next/link';
import { STUDIO } from '@/lib/config';

/**
 * `compact` mostra só o monograma (usado na barra do topo, onde o nome não cabe
 * bem no celular). Sem `compact`, mostra monograma + nome + tagline.
 */
export function Logo({ href = '/', light = false, compact = false }: { href?: string; light?: boolean; compact?: boolean }) {
  return (
    <Link href={href} className="group flex min-w-0 items-center gap-3" aria-label={`${STUDIO.name} — início`}>
      <span
        className={`grid shrink-0 place-items-center rounded-full border font-serif italic transition ${
          compact ? 'h-10 w-10 text-xl' : 'h-9 w-9 text-lg'
        } ${light ? 'border-gold-300 text-gold-200' : 'border-gold-500 text-wine-700 group-hover:bg-wine-700 group-hover:text-cream-50'}`}
      >
        {STUDIO.name.charAt(0)}
      </span>
      {!compact && (
        <span className="min-w-0 leading-none">
          <span className={`block font-serif text-xl leading-tight tracking-wide ${light ? 'text-cream-50' : 'text-wine-800'}`}>
            {STUDIO.name}
          </span>
          <span className={`mt-1 block whitespace-nowrap text-[10px] uppercase tracking-[0.3em] ${light ? 'text-gold-200' : 'text-gold-600'}`}>
            {STUDIO.tagline}
          </span>
        </span>
      )}
    </Link>
  );
}
