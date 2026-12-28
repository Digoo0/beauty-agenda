import Link from 'next/link';
import { Logo } from './Logo';

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-beige-200/70 bg-cream/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between sm:h-20">
        <Logo />
        <nav className="flex items-center gap-1 sm:gap-6">
          <a href="#portfolio" className="hidden text-sm text-ink/70 transition hover:text-wine-700 md:inline">
            Portfólio
          </a>
          <a href="#servicos" className="hidden text-sm text-ink/70 transition hover:text-wine-700 md:inline">
            Serviços
          </a>
          <Link href="/agendar" className="btn-primary btn-sm whitespace-nowrap sm:px-6 sm:py-3 sm:text-sm">
            Agendar Horário
          </Link>
        </nav>
      </div>
    </header>
  );
}
