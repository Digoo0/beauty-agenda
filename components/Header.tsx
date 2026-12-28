'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CalendarIcon, CloseIcon, MenuIcon } from './icons';
import { Logo } from './Logo';

const NAV = [
  { href: '#inicio', label: 'Início' },
  { href: '#servicos', label: 'Serviços' },
  { href: '#sobre', label: 'Sobre' },
  { href: '#portfolio', label: 'Portfólio' },
  { href: '#contato', label: 'Contato' },
];

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-beige-200/70 bg-cream-50/90 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4 sm:h-20">
        <Logo />

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Seções">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="text-sm text-ink/70 transition hover:text-wine-700">
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/agendar" className="btn-primary btn-sm whitespace-nowrap sm:px-6 sm:py-3 sm:text-sm">
            <CalendarIcon className="hidden h-4 w-4 sm:block" /> Agendar Horário
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-full text-wine-700 hover:bg-beige-100 lg:hidden"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={open}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="animate-fade-up border-t border-beige-200 bg-cream-50 lg:hidden" aria-label="Seções">
          <div className="container-page flex flex-col py-2">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className="border-b border-beige-200/60 py-3.5 font-serif text-xl text-wine-800 last:border-0"
              >
                {n.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
