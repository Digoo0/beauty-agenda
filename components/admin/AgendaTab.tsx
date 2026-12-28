'use client';

import { useCallback, useEffect, useState } from 'react';
import { useToast } from '@/components/Toast';
import { Alert, Skeleton, Spinner, WhatsAppIcon } from '@/components/ui';
import { STUDIO } from '@/lib/config';
import { maskPhone, whatsappLink } from '@/lib/phone';
import {
  friendlyError,
  supabase,
  type Appointment,
  type AppointmentStatus,
  type BlockedSlot,
} from '@/lib/supabase';
import { formatDateLong, hhmm, nowInStudio } from '@/lib/time';
import { DayPicker } from './DayPicker';
import { RescheduleModal } from './RescheduleModal';

const STATUS: Record<AppointmentStatus, { label: string; cls: string }> = {
  confirmed: { label: 'Confirmado', cls: 'bg-wine-50 text-wine-700 border-wine-100' },
  completed: { label: 'Concluído', cls: 'bg-gold-200/40 text-gold-600 border-gold-300/60' },
  cancelled: { label: 'Cancelado', cls: 'bg-beige-100 text-ink/45 border-beige-200' },
};

export function AgendaTab() {
  const toast = useToast();
  const [date, setDate] = useState(() => nowInStudio().dateISO);
  const [items, setItems] = useState<Appointment[]>([]);
  const [blocks, setBlocks] = useState<BlockedSlot[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState<string | null>(null);
  const [rescheduling, setRescheduling] = useState<Appointment | null>(null);
  const [showCancelled, setShowCancelled] = useState(false);

  const load = useCallback(async (d: string) => {
    setState('loading');
    const [appts, blk] = await Promise.all([
      supabase
        .from('appointments')
        .select('*, service:services(id, name, duration_minutes)')
        .eq('date', d)
        .order('start_time'),
      supabase.from('blocked_slots').select('*').eq('date', d).order('start_time', { nullsFirst: true }),
    ]);
    const err = appts.error || blk.error;
    if (err) {
      setError(friendlyError(err));
      setState('error');
      return;
    }
    setItems((appts.data ?? []) as Appointment[]);
    setBlocks((blk.data ?? []) as BlockedSlot[]);
    setState('ready');
  }, []);

  useEffect(() => {
    load(date);
  }, [date, load]);

  async function setStatus(a: Appointment, status: AppointmentStatus) {
    setBusyId(a.id);
    const { error } = await supabase.from('appointments').update({ status }).eq('id', a.id);
    setBusyId(null);
    setConfirmCancel(null);
    if (error) return toast(friendlyError(error), 'error');
    setItems((list) => list.map((x) => (x.id === a.id ? { ...x, status } : x)));
    toast(status === 'cancelled' ? 'Agendamento cancelado — horário liberado.' : 'Marcado como concluído.');
  }

  const visible = items.filter((a) => showCancelled || a.status !== 'cancelled');
  const confirmed = items.filter((a) => a.status === 'confirmed').length;
  const cancelledCount = items.filter((a) => a.status === 'cancelled').length;
  const dayBlocked = blocks.some((b) => !b.start_time);

  return (
    <div className="space-y-5">
      <DayPicker value={date} onChange={setDate} />

      {state === 'ready' && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink/60">
          <span>
            <strong className="font-medium text-wine-700">{confirmed}</strong> confirmado{confirmed === 1 ? '' : 's'}
            {' · '}
            {items.length - cancelledCount} no total
          </span>
          {cancelledCount > 0 && (
            <button onClick={() => setShowCancelled((v) => !v)} className="text-xs text-gold-600 hover:text-wine-700">
              {showCancelled ? 'Ocultar' : 'Mostrar'} cancelados ({cancelledCount})
            </button>
          )}
        </div>
      )}

      {state === 'loading' && (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      )}

      {state === 'error' && (
        <Alert
          tone="error"
          action={
            <button onClick={() => load(date)} className="btn-outline btn-sm">
              Tentar novamente
            </button>
          }
        >
          {error}
        </Alert>
      )}

      {state === 'ready' && blocks.length > 0 && (
        <div className="space-y-2">
          {blocks.map((b) => (
            <div
              key={b.id}
              className="flex items-center gap-3 rounded-xl border border-dashed border-beige-400 bg-beige-100/60 px-4 py-3 text-sm text-ink/70"
            >
              <span aria-hidden>⦸</span>
              <span className="tabular-nums">
                {b.start_time ? `${hhmm(b.start_time)} – ${hhmm(b.end_time)}` : 'Dia inteiro bloqueado'}
              </span>
              {b.reason && <span className="text-ink/50">· {b.reason}</span>}
            </div>
          ))}
        </div>
      )}

      {state === 'ready' && !visible.length && (
        <div className="card px-6 py-14 text-center">
          <p className="font-serif text-2xl text-wine-800">{dayBlocked ? 'Dia bloqueado' : 'Agenda livre'}</p>
          <p className="mt-2 text-sm text-ink/55">
            Nenhum agendamento para {formatDateLong(date)}.
          </p>
        </div>
      )}

      {state === 'ready' && (
        <ul className="space-y-3">
          {visible.map((a) => {
            const st = STATUS[a.status];
            const isBusy = busyId === a.id;
            const firstName = a.client_name.split(' ')[0];
            const msg =
              `Olá, ${firstName}! Aqui é do ${STUDIO.name}. ` +
              `Passando para lembrar do seu horário de ${a.service?.name ?? 'atendimento'} ` +
              `em ${formatDateLong(a.date)} às ${hhmm(a.start_time)}. Até lá! ✨`;
            return (
              <li
                key={a.id}
                className={`card overflow-hidden transition ${a.status === 'cancelled' ? 'opacity-60' : ''}`}
              >
                <div className="flex gap-4 p-4 sm:p-5">
                  <div className="w-16 shrink-0 border-r border-beige-200 pr-4 text-center tabular-nums">
                    <p className="font-serif text-2xl leading-none text-wine-800">{hhmm(a.start_time)}</p>
                    <p className="mt-1 text-xs text-ink/45">{hhmm(a.end_time)}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className={`truncate font-medium ${a.status === 'cancelled' ? 'line-through' : ''}`}>
                        {a.client_name}
                      </p>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] ${st.cls}`}>{st.label}</span>
                    </div>
                    <p className="mt-0.5 text-sm text-ink/60">{a.service?.name ?? 'Serviço removido'}</p>
                    <p className="mt-0.5 text-xs tabular-nums text-ink/45">{maskPhone(a.client_phone.length > 11 ? a.client_phone.slice(2) : a.client_phone)}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-beige-200 bg-cream/60 px-4 py-3">
                  <a
                    href={whatsappLink(a.client_phone, msg)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm border border-beige-300 bg-white text-ink hover:border-gold-500"
                  >
                    <WhatsAppIcon /> WhatsApp
                  </a>

                  {a.status === 'confirmed' && confirmCancel !== a.id && (
                    <>
                      <button onClick={() => setStatus(a, 'completed')} disabled={isBusy} className="btn-ghost btn-sm">
                        {isBusy ? <Spinner /> : '✓'} Concluir
                      </button>
                      <button onClick={() => setRescheduling(a)} disabled={isBusy} className="btn-ghost btn-sm">
                        Reagendar
                      </button>
                      <button
                        onClick={() => setConfirmCancel(a.id)}
                        disabled={isBusy}
                        className="btn btn-sm ml-auto text-ink/50 hover:bg-wine-50 hover:text-wine-700"
                      >
                        Cancelar
                      </button>
                    </>
                  )}

                  {a.status === 'confirmed' && confirmCancel === a.id && (
                    <div className="ml-auto flex items-center gap-2">
                      <span className="text-xs text-wine-700">Cancelar este horário?</span>
                      <button onClick={() => setConfirmCancel(null)} disabled={isBusy} className="btn-ghost btn-sm">
                        Não
                      </button>
                      <button
                        onClick={() => setStatus(a, 'cancelled')}
                        disabled={isBusy}
                        className="btn btn-sm bg-wine-700 text-cream-50 hover:bg-wine-800"
                      >
                        {isBusy ? <Spinner /> : 'Sim, cancelar'}
                      </button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {rescheduling && (
        <RescheduleModal
          appointment={rescheduling}
          onClose={() => setRescheduling(null)}
          onDone={(newDate) => {
            setRescheduling(null);
            toast('Agendamento reagendado.');
            if (newDate === date) load(date);
            else setDate(newDate);
          }}
        />
      )}
    </div>
  );
}
