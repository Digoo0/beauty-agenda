import { TESTIMONIALS } from '@/lib/config';
import { StarIcon } from '../icons';
import { SectionTitle } from '../ui';

/** Só renderiza quando houver depoimentos reais em lib/config.ts. */
export function Testimonials() {
  if (!TESTIMONIALS.length) return null;

  return (
    <section id="depoimentos" className="scroll-mt-24 py-20 sm:py-28">
      <div className="container-page">
        <SectionTitle eyebrow="Quem já veio" title="O que dizem nossas clientes" />
        <div className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="card flex w-[85%] shrink-0 snap-center flex-col p-6 md:w-auto">
              <div className="flex gap-0.5 text-gold-500" aria-label={`${t.rating} de 5 estrelas`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <StarIcon key={n} filled={n <= t.rating} />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 font-serif text-lg italic leading-snug text-ink/80">“{t.text}”</blockquote>
              <figcaption className="mt-5 flex items-center gap-3 text-sm font-medium">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-wine-50 font-serif text-wine-700">{t.name.charAt(0)}</span>
                {t.name}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
