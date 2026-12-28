import Link from 'next/link';
import { asset, IMAGES, OFFER } from '@/lib/config';
import { ArrowIcon, Branch } from '../icons';

export function OfferBand() {
  return (
    <section className="relative overflow-hidden bg-beige-100">
      <Branch className="pointer-events-none absolute -left-8 -top-10 h-64 w-52 -scale-x-100 text-beige-300/80" />
      <div className="container-page relative flex flex-col items-center gap-8 py-14 text-center md:flex-row md:justify-between md:text-left">
        <div>
          <p className="eyebrow">{OFFER.eyebrow}</p>
          <h2 className="mt-3 text-4xl text-wine-800 sm:text-5xl">{OFFER.title}</h2>
          <p className="mt-2 font-serif text-xl text-ink/70">{OFFER.subtitle}</p>
        </div>
        <div className="flex items-center gap-8">
          <Link href="/agendar" className="btn-primary px-8 py-4">
            Agendar agora <ArrowIcon className="h-4 w-4" />
          </Link>
          {IMAGES.offer && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={asset(IMAGES.offer)} alt="" className="hidden h-48 w-auto object-contain lg:block" />
          )}
        </div>
      </div>
    </section>
  );
}
