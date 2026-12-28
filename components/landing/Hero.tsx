import Link from 'next/link';
import { asset, HERO, HIGHLIGHTS, IMAGES, STUDIO } from '@/lib/config';
import { ArrowIcon, Branch, CalendarIcon, HeartIcon, LeafIcon, ShieldIcon, SparkleIcon } from '../icons';

const ICONS = { sparkle: SparkleIcon, leaf: LeafIcon, shield: ShieldIcon, heart: HeartIcon };

export function Hero() {
  return (
    <section id="inicio" className="relative scroll-mt-24 overflow-hidden bg-gradient-to-b from-cream-50 via-cream to-cream">
      <Branch className="pointer-events-none absolute -left-12 top-10 hidden h-80 w-64 -scale-x-100 text-beige-300/70 lg:block" />

      <div className="container-page relative grid items-center gap-12 pb-14 pt-12 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-20 lg:pt-20">
        <div className="animate-fade-up text-center lg:text-left">
          <p className="font-serif text-3xl tracking-wide text-wine-800 sm:text-4xl">{STUDIO.name}</p>
          <p className="mt-2 text-[11px] uppercase tracking-[0.32em] text-gold-600">{STUDIO.tagline}</p>
          <div className="gold-rule mx-auto my-7 lg:mx-0" />
          <p className="font-serif text-xl italic text-gold-600 sm:text-2xl">{HERO.script}</p>
          <h1 className="mt-4 text-5xl leading-[1.02] text-wine-800 sm:text-6xl lg:text-7xl">
            {HERO.titleLines.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
            <em className="block text-gold-600">{HERO.titleAccent}</em>
          </h1>
          <p className="mx-auto mt-6 max-w-md text-base font-light leading-relaxed text-ink/70 sm:text-lg lg:mx-0">{HERO.text}</p>
          <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link href="/agendar" className="btn-primary w-full px-8 py-4 sm:w-auto">
              Agendar Horário <CalendarIcon className="h-4 w-4" />
            </Link>
            <a href="#servicos" className="btn-outline w-full px-8 py-4 sm:w-auto">
              Ver serviços <ArrowIcon className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Foto em arco */}
        <div className="relative mx-auto w-full max-w-[340px] sm:max-w-sm lg:max-w-[420px]">
          <div className="absolute -inset-3 rounded-t-full border border-gold-400/60 sm:-inset-4" />
          <div className="absolute -bottom-6 -right-6 hidden h-32 w-32 rounded-full bg-beige-200/80 blur-2xl sm:block" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-gradient-to-b from-beige-200 via-beige-100 to-cream-100 shadow-lift">
            {IMAGES.hero ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={asset(IMAGES.hero)}
                alt={`Resultado de sobrancelha feita no ${STUDIO.name}`}
                className="h-full w-full object-cover object-[50%_35%]"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-end px-8 pb-12 text-center">
                <svg viewBox="0 0 200 60" className="mb-10 w-3/4 text-wine-700/70" fill="none" aria-hidden>
                  <path d="M6 46C50 6 130 2 194 34" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                  <path d="M50 54c22-9 60-11 92-2" stroke="#B8955A" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <p className="font-serif text-2xl italic leading-snug text-wine-800">“Beleza que respeita a sua essência.”</p>
              </div>
            )}
          </div>
          <div className="absolute -left-4 bottom-10 rounded-2xl border border-beige-200 bg-cream-50/95 px-4 py-3 shadow-soft backdrop-blur sm:-left-10">
            <p className="font-serif text-lg leading-none text-wine-800">Brow Lamination</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-gold-600">Resultado real</p>
          </div>
        </div>
      </div>

      {/* Faixa de diferenciais */}
      <div className="container-page relative pb-4">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 rounded-2xl border border-beige-200 bg-cream-50 px-5 py-6 shadow-soft sm:px-8 sm:py-7 lg:grid-cols-4">
          {HIGHLIGHTS.map((h) => {
            const Icon = ICONS[h.icon];
            return (
              <li key={h.title} className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold-400/60 bg-beige-100/60 text-wine-700">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="leading-tight">
                  <span className="block text-sm font-medium text-ink">{h.title}</span>
                  <span className="mt-0.5 block text-xs text-ink/55">{h.text}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
