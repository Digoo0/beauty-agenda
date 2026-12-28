import { STUDIO } from '@/lib/config';
import { ClockIcon, PhoneIcon, PinIcon, SparkleIcon } from '../icons';
import { hoursText, phoneDisplay, whatsappHref } from './contact';

export function TopBar() {
  return (
    <div className="bg-wine-900 text-[11px] tracking-wide text-cream-100/80 sm:text-xs">
      <div className="container-page flex h-9 items-center justify-center gap-6 md:justify-between">
        <span className="hidden items-center gap-2 md:flex">
          {STUDIO.address ? (
            <>
              <PinIcon className="h-3.5 w-3.5 text-gold-300" /> {STUDIO.address}
            </>
          ) : (
            <>
              <ClockIcon className="h-3.5 w-3.5 text-gold-300" /> {hoursText}
            </>
          )}
        </span>
        <span className="flex items-center gap-2">
          <SparkleIcon className="h-3.5 w-3.5 text-gold-300" />
          <span className="min-[400px]:hidden">Agende online · confirmação na hora</span>
          <span className="hidden min-[400px]:inline">Agende online a qualquer hora — confirmação na hora</span>
        </span>
        <span className="hidden md:flex">
          {phoneDisplay ? (
            <a href={whatsappHref} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-gold-200">
              <PhoneIcon className="h-3.5 w-3.5 text-gold-300" /> {phoneDisplay}
            </a>
          ) : (
            <span className="flex items-center gap-2">
              <ClockIcon className="h-3.5 w-3.5 text-gold-300" /> {STUDIO.address ? hoursText : STUDIO.tagline}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
