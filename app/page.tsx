import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Gallery } from '@/components/Gallery';
import { Header } from '@/components/Header';
import { ServicesList } from '@/components/ServicesList';
import { SectionTitle } from '@/components/ui';
import { SCHEDULE, STUDIO } from '@/lib/config';
import { fromMinutes } from '@/lib/time';

export default function Home() {
  return (
    <>
      <Header />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="container-page grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
            <div className="animate-fade-up text-center lg:text-left">
              <p className="eyebrow">Design de sobrancelhas · Cílios</p>
              <h1 className="mt-5 text-5xl leading-[1.05] text-wine-800 sm:text-6xl lg:text-7xl">
                Realce a beleza <em className="text-gold-600">natural</em> do seu olhar
              </h1>
              <p className="mx-auto mt-6 max-w-md text-lg font-light leading-relaxed text-ink/70 lg:mx-0">
                Técnicas delicadas e personalizadas para valorizar seus traços — com tempo, cuidado e atenção a cada
                detalhe.
              </p>
              <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <Link href="/agendar" className="btn-primary w-full px-8 py-4 sm:w-auto">
                  Agendar Horário
                </Link>
                <a href="#servicos" className="btn-ghost w-full sm:w-auto">
                  Ver serviços
                </a>
              </div>
            </div>

            {/* Arco decorativo */}
            <div className="relative mx-auto w-full max-w-sm lg:max-w-md">
              <div className="absolute -inset-3 rounded-t-full border border-gold-400/50" />
              <div className="relative flex aspect-[4/5] flex-col items-center justify-end overflow-hidden rounded-t-full bg-gradient-to-b from-beige-200 via-beige-100 to-cream-100 px-8 pb-12 text-center">
                <svg viewBox="0 0 200 60" className="mb-10 w-3/4 text-wine-700/70" fill="none" aria-hidden="true">
                  <path d="M6 46C50 6 130 2 194 34" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                  <path d="M50 54c22-9 60-11 92-2" stroke="#B8955A" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <p className="font-serif text-2xl italic leading-snug text-wine-800">
                  “Beleza que respeita
                  <br />a sua essência.”
                </p>
                <div className="gold-rule mt-5" />
              </div>
            </div>
          </div>
        </section>

        {/* Portfólio */}
        <section id="portfolio" className="scroll-mt-20 bg-cream-50 py-20 sm:py-28">
          <div className="container-page">
            <SectionTitle
              eyebrow="Portfólio"
              title="Trabalhos recentes"
              subtitle="Cada olhar é único. Veja alguns resultados realizados no estúdio."
            />
            <Gallery />
          </div>
        </section>

        {/* Serviços + horário */}
        <section id="servicos" className="scroll-mt-20 py-20 sm:py-28">
          <div className="container-page">
            <SectionTitle eyebrow="Serviços" title="O que oferecemos" />
            <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <ServicesList />
              </div>

              <aside className="card flex flex-col justify-between gap-8 bg-beige-100 p-7 sm:p-8">
                <div>
                  <p className="eyebrow">Horário de funcionamento</p>
                  <p className="mt-4 font-serif text-3xl text-wine-800">{STUDIO.hoursLabel}</p>
                  <p className="mt-1 text-2xl font-light tabular-nums text-ink/80">
                    {fromMinutes(SCHEDULE.openMinutes)} — {fromMinutes(SCHEDULE.closeMinutes)}
                  </p>
                  <div className="gold-rule mt-6" />
                  <p className="mt-6 text-sm leading-relaxed text-ink/65">
                    Atendimento com hora marcada. Reservamos um intervalo entre clientes para preparar o ambiente com
                    calma e garantir sua pontualidade.
                  </p>
                </div>
                <Link href="/agendar" className="btn-primary">
                  Ver horários disponíveis
                </Link>
              </aside>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
