export const STUDIO = {
  name: process.env.NEXT_PUBLIC_STUDIO_NAME || 'Bordô Studio',
  tagline: 'Sobrancelhas & Cílios',
  whatsapp: (process.env.NEXT_PUBLIC_STUDIO_WHATSAPP || '').replace(/\D/g, ''),
  instagram: process.env.NEXT_PUBLIC_STUDIO_INSTAGRAM || '',
  address: process.env.NEXT_PUBLIC_STUDIO_ADDRESS || '',
  hoursLabel: 'Todos os dias',
};

/**
 * Regras da agenda. Mantenha em sincronia com supabase/migrations/20261228022354_init.sql
 * (o banco é a fonte da verdade e rejeita qualquer agendamento inválido).
 */
export const SCHEDULE = {
  openMinutes: 10 * 60, // 10:00
  closeMinutes: 20 * 60, // 20:00
  bufferMinutes: 20, // intervalo obrigatório entre atendimentos
  stepMinutes: 30, // grade base de horários oferecidos
  maxDaysAhead: 60, // janela de agendamento
  timeZone: 'America/Sao_Paulo',
};

/**
 * Portfólio. Coloque as fotos em /public/gallery e preencha `src`
 * (ex.: '/gallery/brow-1.jpg'). Sem `src`, um placeholder elegante é exibido.
 */
export const GALLERY: { src?: string; title: string; tall?: boolean }[] = [
  { title: 'Brow Lamination', tall: true },
  { title: 'Design + Henna' },
  { title: 'Lash Lifting' },
  { title: 'Design natural', tall: true },
  { title: 'Antes & depois' },
  { title: 'Lash Lifting' },
];
