import { SCHEDULE } from './config';
import { fromMinutes, toMinutes } from './time';

export type Busy =
  | { kind: 'appointment'; start: number; end: number }
  | { kind: 'block'; start: number; end: number }
  | { kind: 'day' };

type Row = { start_time: string | null; end_time: string | null; kind?: string };

/** Converte linhas de appointments/blocked_slots (ou do RPC get_unavailable) em intervalos ocupados. */
export function toBusy(rows: Row[], kind?: 'appointment' | 'block'): Busy[] {
  return rows.map((r) => {
    const k = (kind ?? r.kind) === 'appointment' ? 'appointment' : 'block';
    if (!r.start_time || !r.end_time) return { kind: 'day' as const };
    return { kind: k, start: toMinutes(r.start_time), end: toMinutes(r.end_time) };
  });
}

/**
 * Calcula os horários livres de um dia para um serviço.
 *
 * Regras:
 *  - início >= abertura e início + duração + intervalo <= fechamento
 *  - agendamento existente [s, e] ocupa [s, e + intervalo); o novo ocupa [S, S + duração + intervalo)
 *  - bloqueio [s, e] não pode sobrepor [S, S + duração)
 *  - dia bloqueado inteiro => nenhum horário
 *  - hoje: só horários futuros
 *
 * Candidatos = grade base (a cada `stepMinutes`) + o primeiro horário livre logo após cada
 * ocupação (ex.: atendimento 10:00–11:00 => 11:20 é oferecido) + o último início possível
 * antes de cada ocupação e antes do fechamento — assim nenhuma janela útil fica de fora.
 */
export function computeAvailableSlots(opts: {
  dateISO: string;
  durationMinutes: number;
  busy: Busy[];
  now?: { dateISO: string; minutes: number };
}): string[] {
  const { openMinutes: open, closeMinutes: close, bufferMinutes: buffer, stepMinutes: step } = SCHEDULE;
  const { dateISO, durationMinutes: dur, busy, now } = opts;

  if (now && dateISO < now.dateISO) return [];
  if (busy.some((b) => b.kind === 'day')) return [];

  const ranges = busy.filter((b): b is Exclude<Busy, { kind: 'day' }> => b.kind !== 'day');

  const candidates = new Set<number>();
  for (let t = open; t < close; t += step) candidates.add(t);
  for (const b of ranges) {
    candidates.add(b.kind === 'appointment' ? b.end + buffer : b.end);
    // Último início que ainda termina (+ intervalo) antes da próxima ocupação.
    candidates.add(b.start - dur - (b.kind === 'appointment' ? buffer : 0));
  }
  candidates.add(close - dur - buffer); // último horário do dia

  const minStart = now && dateISO === now.dateISO ? now.minutes + 1 : -Infinity;

  return [...candidates]
    .filter((t) => t >= open && t + dur + buffer <= close && t >= minStart)
    .filter((t) =>
      ranges.every((b) =>
        b.kind === 'appointment'
          ? !(t < b.end + buffer && b.start < t + dur + buffer)
          : !(t < b.end && b.start < t + dur),
      ),
    )
    .sort((a, b) => a - b)
    .map(fromMinutes);
}

export function endTimeFor(start: string, durationMinutes: number): string {
  return fromMinutes(toMinutes(start) + durationMinutes);
}

export function groupByPeriod(slots: string[]) {
  const groups: { label: string; slots: string[] }[] = [
    { label: 'Manhã', slots: [] },
    { label: 'Tarde', slots: [] },
    { label: 'Noite', slots: [] },
  ];
  for (const s of slots) {
    const m = toMinutes(s);
    groups[m < 12 * 60 ? 0 : m < 18 * 60 ? 1 : 2].slots.push(s);
  }
  return groups.filter((g) => g.slots.length);
}
