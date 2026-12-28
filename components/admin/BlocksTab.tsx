'use client';

import { useCallback, useEffect, useState } from 'react';
import { useToast } from '@/components/Toast';
import { Alert, Skeleton, Spinner } from '@/components/ui';
import { SCHEDULE } from '@/lib/config';
import { friendlyError, supabase, type BlockedSlot } from '@/lib/supabase';
import { formatDateLong, fromMinutes, hhmm, nowInStudio } from '@/lib/time';

const TIME_OPTIONS: string[] = [];
for (let t = SCHEDULE.openMinutes; t <= SCHEDULE.closeMinutes; t += 10) TIME_OPTIONS.push(fromMinutes(t));

export function BlocksTab() {
  const toast = useToast();
  const today = nowInStudio().dateISO;

  const [items, setItems] = useState<BlockedSlot[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');

  const [date, setDate] = useState(today);
  const [fullDay, setFullDay] = useState(true);
  const [start, setStart] = useState('12:00');
  const [end, setEnd] = useState('13:00');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const load = useCallback(async () => {
    setState('loading');
    const { data, error } = await supabase
      .from('blocked_slots')
      .select('*')
      .gte('date', today)
      .order('date')
      .order('start_time', { nullsFirst: true });
    if (error) {
      setError(friendlyError(error));
      setState('error');
      return;
    }
    setItems((data ?? []) as BlockedSlot[]);
    setState('ready');
  }, [today]);

  useEffect(() => {
    load();
  }, [load]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    if (!date) return setFormError('Escolha a data.');
    if (!fullDay && start >= end) return setFormError('O horário final deve ser depois do inicial.');

    setSaving(true);
    // Avisa se há agendamentos confirmados no período (o bloqueio não os cancela).
    let conflictQuery = supabase
      .from('appointments')
      .select('id', { count: 'exact', head: true })
      .eq('date', date)
      .eq('status', 'confirmed');
    if (!fullDay) conflictQuery = conflictQuery.lt('start_time', end).gt('end_time', start);
    const { count } = await conflictQuery;

    const { error } = await supabase.from('blocked_slots').insert({
      date,
      start_time: fullDay ? null : start,
      end_time: fullDay ? null : end,
      reason: reason.trim() || null,
    });
    setSaving(false);
    if (error) return setFormError(friendlyError(error));

    setReason('');
    toast('Bloqueio criado.');
    if (count) {
      toast(
        `Atenção: há ${count} agendamento${count > 1 ? 's' : ''} confirmado${count > 1 ? 's' : ''} nesse período. Verifique na Agenda.`,
        'error',
      );
    }
    load();
  }

  async function remove(id: string) {
    setDeleting(id);
    const { error } = await supabase.from('blocked_slots').delete().eq('id', id);
    setDeleting(null);
    setConfirmDelete(null);
    if (error) return toast(friendlyError(error), 'error');
    setItems((l) => l.filter((b) => b.id !== id));
    toast('Bloqueio removido — horários liberados.');
  }

  return (
    <div className="space-y-6">
      <form onSubmit={create} className="card space-y-5 p-5 sm:p-6">
        <div>
          <p className="eyebrow">Novo bloqueio</p>
          <h2 className="mt-1 text-2xl text-wine-800">Bloquear dia ou horário</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="b-date" className="label">
              Data
            </label>
            <input id="b-date" type="date" min={today} className="input" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <span className="label">Tipo</span>
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-beige-300 bg-white/60 p-1">
              {[
                { v: true, l: 'Dia inteiro' },
                { v: false, l: 'Faixa de horário' },
              ].map((o) => (
                <button
                  key={o.l}
                  type="button"
                  onClick={() => setFullDay(o.v)}
                  className={`rounded-lg py-2.5 text-sm transition ${
                    fullDay === o.v ? 'bg-wine-700 text-cream-50' : 'text-ink/60 hover:bg-beige-100'
                  }`}
                >
                  {o.l}
                </button>
              ))}
            </div>
          </div>
        </div>

        {!fullDay && (
          <div className="grid grid-cols-2 gap-4 animate-fade-up">
            <div>
              <label htmlFor="b-start" className="label">
                Das
              </label>
              <select id="b-start" className="input" value={start} onChange={(e) => setStart(e.target.value)}>
                {TIME_OPTIONS.slice(0, -1).map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="b-end" className="label">
                Até
              </label>
              <select id="b-end" className="input" value={end} onChange={(e) => setEnd(e.target.value)}>
                {TIME_OPTIONS.slice(1).map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div>
          <label htmlFor="b-reason" className="label">
            Motivo (opcional)
          </label>
          <input
            id="b-reason"
            className="input"
            placeholder={fullDay ? 'Folga, feriado…' : 'Almoço, compromisso…'}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={120}
          />
        </div>

        {formError && <Alert tone="error">{formError}</Alert>}

        <button type="submit" disabled={saving} className="btn-primary w-full sm:w-auto">
          {saving ? (
            <>
              <Spinner /> Salvando…
            </>
          ) : (
            'Criar bloqueio'
          )}
        </button>
      </form>

      <section>
        <h3 className="mb-3 font-serif text-xl text-wine-800">Próximos bloqueios</h3>
        {state === 'loading' && (
          <div className="space-y-2">
            {[0, 1].map((i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        )}
        {state === 'error' && (
          <Alert
            tone="error"
            action={
              <button onClick={load} className="btn-outline btn-sm">
                Tentar novamente
              </button>
            }
          >
            {error}
          </Alert>
        )}
        {state === 'ready' && !items.length && <Alert>Nenhum bloqueio futuro.</Alert>}
        {state === 'ready' && items.length > 0 && (
          <ul className="divide-y divide-beige-200 overflow-hidden rounded-2xl border border-beige-200 bg-cream-50">
            {items.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium first-letter:uppercase">{formatDateLong(b.date)}</p>
                  <p className="truncate text-xs text-ink/55">
                    {b.start_time ? `${hhmm(b.start_time)} – ${hhmm(b.end_time)}` : 'Dia inteiro'}
                    {b.reason && ` · ${b.reason}`}
                  </p>
                </div>
                {confirmDelete === b.id ? (
                  <div className="flex shrink-0 items-center gap-1">
                    <button onClick={() => setConfirmDelete(null)} className="btn-ghost btn-sm" disabled={deleting === b.id}>
                      Não
                    </button>
                    <button
                      onClick={() => remove(b.id)}
                      disabled={deleting === b.id}
                      className="btn btn-sm bg-wine-700 text-cream-50 hover:bg-wine-800"
                    >
                      {deleting === b.id ? <Spinner /> : 'Remover'}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmDelete(b.id)}
                    className="btn btn-sm shrink-0 text-ink/50 hover:bg-wine-50 hover:text-wine-700"
                  >
                    Excluir
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
