import Link from 'next/link';
import { STUDIO } from '@/lib/config';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="bg-wine-900 text-cream-100">
      <div className="container-page py-16 text-center sm:py-20">
        <p className="eyebrow text-gold-300">Seu momento</p>
        <h2 className="mx-auto mt-4 max-w-lg text-4xl text-cream-50 sm:text-5xl">
          Pronta para um olhar <em className="text-gold-300">ainda mais seu</em>?
        </h2>
        <Link
          href="/agendar"
          className="btn mt-8 bg-gold-400 text-wine-900 hover:bg-gold-300 focus-visible:ring-offset-wine-900"
        >
          Agendar Horário
        </Link>
      </div>

      <div className="border-t border-cream-50/10">
        <div className="container-page flex flex-col items-center gap-5 py-8 text-sm sm:flex-row sm:justify-between">
          <Logo light />
          <div className="flex flex-col items-center gap-1 text-cream-100/60 sm:items-end">
            {STUDIO.address && <span>{STUDIO.address}</span>}
            {STUDIO.instagram && (
              <a
                href={`https://instagram.com/${STUDIO.instagram.replace('@', '')}`}
                target="_blank"
                rel="noreferrer"
                className="hover:text-gold-300"
              >
                @{STUDIO.instagram.replace('@', '')}
              </a>
            )}
            <span>
              © {new Date().getFullYear()} {STUDIO.name}
              <span className="mx-2 text-cream-100/25">·</span>
              <Link href="/admin" className="text-cream-100/40 underline-offset-4 hover:text-gold-300 hover:underline">
                Área Admin
              </Link>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
