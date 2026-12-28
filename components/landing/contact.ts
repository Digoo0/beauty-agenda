import { SCHEDULE, STUDIO } from '@/lib/config';
import { maskPhone, whatsappLink } from '@/lib/phone';
import { fromMinutes } from '@/lib/time';

export const hoursText = `${STUDIO.hoursLabel} · ${fromMinutes(SCHEDULE.openMinutes)} às ${fromMinutes(SCHEDULE.closeMinutes)}`;

export const phoneDisplay = STUDIO.whatsapp
  ? maskPhone(STUDIO.whatsapp.length > 11 ? STUDIO.whatsapp.slice(2) : STUDIO.whatsapp)
  : '';

export const whatsappHref = STUDIO.whatsapp
  ? whatsappLink(STUDIO.whatsapp, `Olá! Vim pelo site do ${STUDIO.name} e gostaria de tirar uma dúvida.`)
  : '';

export const instagramHref = STUDIO.instagram ? `https://instagram.com/${STUDIO.instagram}` : '';
