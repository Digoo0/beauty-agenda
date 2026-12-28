import Link from 'next/link';
import { ABOUT, asset, IMAGES, STUDIO } from '@/lib/config';
import { ArrowIcon, Branch, CheckCircleIcon } from '../icons';

export function About() {
  return (
    <section id="sobre" className="relative scroll-mt-24 overflow-hidden py-20 sm:py-28">
      <Branch className="pointer-events-none absolute -right-10 top-6 hidden h-80 w-64 text-beige-300 lg:block" />

      <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="relative">
          <div className="absolute -bottom-4 -left-4 hidden h-full w-full rounded-3xl border border-gold-400/40 sm:block" />
          <div className="relative aspect-[4/3.4] overflow-hidden rounded-3xl shadow-lift">
            {IMAGES.about ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={asset(IMAGES.about)} alt={`Espaço do ${STUDIO.name}`} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-beige-200 via-beige-100 to-wine-100 text-center">
                <span className="grid h-24 w-24 place-items-center rounded-full border border-gold-500 font-serif text-5xl italic text-wine-700">
                  {STUDIO.name.charAt(0)}
                </span>
                <p className="mt-5 font-serif text-2xl text-wine-800">{STUDIO.name}</p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.3em] text-gold-600">{STUDIO.tagline}</p>
              </div>
            )}
          </div>
        </div>

        <div className="relative">
          <p className="eyebrow">Sobre nós</p>
          <h2 className="mt-3 text-4xl leading-tight text-wine-800 sm:text-5xl">
            {ABOUT.title.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </h2>
          <p className="mt-5 max-w-lg leading-relaxed text-ink/70">{ABOUT.text}</p>
          <ul className="mt-7 space-y-3">
            {ABOUT.bullets.map((b) => (
              <li key={b} className="flex items-center gap-3 text-sm text-ink/80">
                <CheckCircleIcon className="h-5 w-5 shrink-0 text-gold-500" />
                {b}
              </li>
            ))}
          </ul>
          <Link href="/agendar" className="btn-primary mt-9">
            Agendar meu horário <ArrowIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
