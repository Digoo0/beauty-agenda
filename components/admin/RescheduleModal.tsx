'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar } from '@/components/Calendar';
import { TimeSlots } from '@/components/TimeSlots';
import { Alert, Spinner } from '@/components/ui';
import { SCHEDULE } from '@/lib/config';
import { computeAvailableSlots, endTimeFor, toBusy, type Busy } from '@/lib/schedule';
import { friendlyError, supabase, type Appointment } from '@/lib/supabase';
import { addDays, formatDateLong, hhmm, nowInStudio } from '@/lib/time';

export function RescheduleModal({
  appointment,
  onClose,
  onDone,
}: {
  appointment: Appointment;
  onClose: () => void;
  onDone: (newDate: string) => void;
}) {
  const duration = appointment.service?.duration_minutes ?? 60;
  const [now] = useState(() => nowInStudio());
  const [date, setDate] = useState<string>(appointment.date >= now.dateISO ? appointment.date : now.dateISO);
  const [busy, setBusy] = useState<Busy[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [time, setTime] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const load = useCallback(
    async (d: string) => {
      setState('loading');
      const [appts, blk] = await Promise.all([
        supabase
          .from('appointments')
          .select('start_time, end_time')
          .eq('date', d)
          .eq('status', 'confirmed')
          .neq('id', appointment.id),
        supabase.from('blocked_slots').select('start_time, end_time').eq('date', d),
      ]);
      const err = appts.error || blk.error;
      if (err) {
        setError(friendlyError(err));
        setState('error');
        return;
      }
      setBusy([...toBusy(appts.data ?? [], 'appointment'), ...toBusy(blk.data ?? [], 'block')]);
      setState('ready');
    },
    [appointment.id],
  );

  useEffect(() => {
    load(date);
    setTime(null);
  }, [date, load]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !saving && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, saving]);

  const slots = useMemo(
    () => (state === 'ready' ? computeAvailableSlots({ dateISO: date, durationMinutes: duration, busy, now }) : []),
    [state, date, duration, busy, now],
  );

  async function save() {
    if (!time) return;
    setSaving(true);
    setSaveError('');
    const { error } = await supabase
      .from('appointments')
      .update({ date, start_time: time, end_time: endTimeFor(time, duration) })
      .eq('id', appointment.id);
    setSaving(false);
    if (error) {
      setSaveError(friendlyError(error));
      load(date);
      return;
    }
    onDone(date);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={() => !saving && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reschedule-title"
    >
      <div
        className="max-h-[92dvh] w-full max-w-lg animate-fade-up overflow-y-auto rounded-t-3xl bg-cream-50 p-5 shadow-lift sm:rounded-3xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Reagendar</p>
            <h2 id="reschedule-title" className="mt-1 text-2xl text-wine-800">
              {appointment.client_name}
            </h2>
            <p className="text-sm text-ink/55">
              {appointment.service?.name} · atual: {formatDateLong(appointment.date)}, {hhmm(appointment.start_time)}
            </p>
          </div>
          <button onClick={onClose} disabled={saving} className="text-2xl leading-none text-ink/40 hover:text-wine-700" aria-label="Fechar">
            ×
          </button>
        </div>

        <Calendar
          value={date}
          onChange={setDate}
          minDate={now.dateISO}
          maxDate={addDays(now.dateISO, SCHEDULE.maxDaysAhead * 2)}
        />

        <div className="mt-6">
          <p className="label">{formatDateLong(date)}</p>
          {state === 'loading' && (
            <div className="flex items-center gap-2 py-4 text-sm text-ink/60">
              <Spinner /> Carregando horários…
            </div>
          )}
          {state === 'error' && <Alert tone="error">{error}</Alert>}
          {state === 'ready' && !slots.length && <Alert>Sem horários livres neste dia.</Alert>}
          {state === 'ready' && slots.length > 0 && <TimeSlots slots={slots} value={time} onChange={setTime} />}
        </div>

        {saveError && (
          <div className="mt-4">
            <Alert tone="error">{saveError}</Alert>
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <button onClick={onClose} disabled={saving} className="btn-ghost">
            Voltar
          </button>
          <button onClick={save} disabled={!time || saving} className="btn-primary flex-1">
            {saving ? (
              <>
                <Spinner /> Salvando…
              </>
            ) : time ? (
              `Mover para ${time}`
            ) : (
              'Escolha um horário'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
