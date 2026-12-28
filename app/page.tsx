import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Gallery } from '@/components/Gallery';
import { Header } from '@/components/Header';
import { ArrowIcon } from '@/components/icons';
import { About } from '@/components/landing/About';
import { Hero } from '@/components/landing/Hero';
import { OfferBand } from '@/components/landing/OfferBand';
import { ServicesGrid } from '@/components/landing/ServicesGrid';
import { Testimonials } from '@/components/landing/Testimonials';
import { TopBar } from '@/components/landing/TopBar';
import { SectionTitle } from '@/components/ui';

export default function Home() {
  return (
    <>
      <TopBar />
      <Header />

      <main className="bg-cream">
        <Hero />

        <section id="servicos" className="scroll-mt-24 pb-4 pt-20 sm:pt-24">
          <div className="container-page">
            <SectionTitle eyebrow="Nossos serviços" title="Cuidado para o seu olhar" />
            <ServicesGrid />
            <div className="mt-10 text-center">
              <Link href="/agendar" className="btn-primary">
                Ver horários disponíveis <ArrowIcon className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        <About />
        <OfferBand />

        <section id="portfolio" className="scroll-mt-24 py-20 sm:py-28">
          <div className="container-page">
            <SectionTitle
              eyebrow="Portfólio"
              title="Trabalhos recentes"
              subtitle="Cada olhar é único. Veja alguns resultados realizados no estúdio."
            />
            <Gallery />
          </div>
        </section>

        <Testimonials />
      </main>

      <Footer />
    </>
  );
}
