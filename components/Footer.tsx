import Link from 'next/link';
import { STUDIO } from '@/lib/config';
import { CalendarIcon, ClockIcon, InstagramIcon, MailIcon, PhoneIcon, PinIcon } from './icons';
import { hoursText, instagramHref, phoneDisplay, whatsappHref } from './landing/contact';
import { Logo } from './Logo';
import { WhatsAppIcon } from './ui';

export function Footer() {
  const contacts = [
    STUDIO.address && { icon: PinIcon, label: STUDIO.address },
    phoneDisplay && { icon: PhoneIcon, label: phoneDisplay, href: whatsappHref },
    STUDIO.email && { icon: MailIcon, label: STUDIO.email, href: `mailto:${STUDIO.email}` },
    { icon: ClockIcon, label: hoursText },
  ].filter(Boolean) as { icon: typeof PinIcon; label: string; href?: string }[];

  const socials = [
    instagramHref && { href: instagramHref, label: 'Instagram', icon: <InstagramIcon className="h-4 w-4" /> },
    whatsappHref && { href: whatsappHref, label: 'WhatsApp', icon: <WhatsAppIcon className="h-4 w-4" /> },
  ].filter(Boolean) as { href: string; label: string; icon: React.ReactNode }[];

  return (
    <footer id="contato" className="scroll-mt-24 bg-wine-900 text-cream-100">
      <div className="container-page grid gap-12 py-16 lg:grid-cols-[1.2fr_1fr_0.8fr] lg:gap-10">
        <div>
          <h2 className="text-4xl leading-tight text-cream-50 sm:text-5xl">
            Pronta para realçar
            <br />
            <em className="text-gold-300">o seu olhar?</em>
          </h2>
          <p className="mt-4 max-w-sm text-sm text-cream-100/65">
            Escolha o serviço e o melhor horário para você. A confirmação é na hora.
          </p>
          <Link
            href="/agendar"
            className="btn mt-7 bg-gold-400 text-wine-900 hover:bg-gold-300 focus-visible:ring-offset-wine-900"
          >
            Agendar Horário <CalendarIcon className="h-4 w-4" />
          </Link>
        </div>

        <ul className="space-y-4 text-sm lg:border-l lg:border-cream-50/10 lg:pl-10">
          {contacts.map((c) => {
            const Icon = c.icon;
            const content = (
              <>
                <Icon className="h-4 w-4 shrink-0 text-gold-300" /> {c.label}
              </>
            );
            return (
              <li key={c.label}>
                {c.href ? (
                  <a href={c.href} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-cream-100/80 hover:text-gold-200">
                    {content}
                  </a>
                ) : (
                  <span className="flex items-center gap-3 text-cream-100/80">{content}</span>
                )}
              </li>
            );
          })}
        </ul>

        {socials.length > 0 && (
          <div>
            <p className="font-serif text-xl text-cream-50">Siga a gente</p>
            <div className="mt-4 flex gap-3">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="grid h-10 w-10 place-items-center rounded-full border border-cream-50/25 text-cream-100 transition hover:border-gold-300 hover:text-gold-300"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-cream-50/10">
        <div className="container-page grid gap-8 py-10 text-sm sm:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Logo light />
            <p className="mt-4 text-xs text-cream-100/45">
              © {new Date().getFullYear()} {STUDIO.name}. Todos os direitos reservados.
            </p>
          </div>
          <div>
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-gold-300">Navegação</p>
            <ul className="space-y-2 text-cream-100/65">
              <li><a href="#inicio" className="hover:text-gold-200">Início</a></li>
              <li><a href="#servicos" className="hover:text-gold-200">Serviços</a></li>
              <li><a href="#sobre" className="hover:text-gold-200">Sobre</a></li>
              <li><a href="#portfolio" className="hover:text-gold-200">Portfólio</a></li>
            </ul>
          </div>
          <div>
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-gold-300">Atendimento</p>
            <ul className="space-y-2 text-cream-100/65">
              <li><Link href="/agendar" className="hover:text-gold-200">Agendar horário</Link></li>
              {whatsappHref && <li><a href={whatsappHref} target="_blank" rel="noreferrer" className="hover:text-gold-200">Falar no WhatsApp</a></li>}
              <li><Link href="/admin" className="text-cream-100/35 hover:text-gold-200">Área Admin</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
