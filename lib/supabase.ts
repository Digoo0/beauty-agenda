import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(url && publishableKey);

// Placeholders evitam crash quando o .env ainda não foi preenchido;
// as telas mostram um aviso nesse caso.
export const supabase = createClient(url || 'http://localhost:54321', publishableKey || 'missing-publishable-key', {
  auth: { persistSession: true, autoRefreshToken: true },
});

export type Service = {
  id: string;
  name: string;
  duration_minutes: number;
  active: boolean;
};

export type AppointmentStatus = 'confirmed' | 'completed' | 'cancelled';

export type Appointment = {
  id: string;
  service_id: string;
  client_name: string;
  client_phone: string;
  date: string;
  start_time: string;
  end_time: string;
  status: AppointmentStatus;
  created_at: string;
  service: Pick<Service, 'id' | 'name' | 'duration_minutes'> | null;
};

export type BlockedSlot = {
  id: string;
  date: string;
  start_time: string | null;
  end_time: string | null;
  reason: string | null;
};

/** Traduz erros do Supabase/Postgres para mensagens amigáveis. */
export function friendlyError(err: unknown): string {
  if (!isSupabaseConfigured) return 'Supabase não configurado. Preencha o arquivo .env.local.';
  const e = err as { message?: string; code?: string } | null;
  const msg = e?.message || '';
  if (e?.code === 'P0001' && msg) return msg; // mensagens de regra de negócio do trigger
  if (/invalid login credentials/i.test(msg)) return 'E-mail ou senha incorretos.';
  if (/email not confirmed/i.test(msg)) return 'Confirme seu e-mail antes de entrar.';
  if (/failed to fetch|network/i.test(msg)) return 'Sem conexão. Verifique sua internet e tente novamente.';
  if (/row-level security|permission denied/i.test(msg)) return 'Você não tem permissão para esta ação.';
  return msg || 'Algo deu errado. Tente novamente.';
}
