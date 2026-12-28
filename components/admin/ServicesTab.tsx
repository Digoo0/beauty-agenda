'use client';

import { useCallback, useEffect, useState } from 'react';
import { useToast } from '@/components/Toast';
import { Alert, Skeleton, Spinner } from '@/components/ui';
import { friendlyError, supabase, type Service } from '@/lib/supabase';

type Draft = { name: string; duration: string; active: boolean };

export function ServicesTab() {
  const toast = useToast();
  const [items, setItems] = useState<Service[]>([]);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState<string | null>(null);

  const [newName, setNewName] = useState('');
  const [newDuration, setNewDuration] = useState('60');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  const toDraft = (s: Service): Draft => ({ name: s.name, duration: String(s.duration_minutes), active: s.active });

  const load = useCallback(async () => {
    setState('loading');
    const { data, error } = await supabase.from('services').select('*').order('active', { ascending: false }).order('name');
    if (error) {
      setError(friendlyError(error));
      setState('error');
      return;
    }
    const list = (data ?? []) as Service[];
    setItems(list);
    setDrafts(Object.fromEntries(list.map((s) => [s.id, toDraft(s)])));
    setState('ready');
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const isDirty = (s: Service) => {
    const d = drafts[s.id];
    return d && (d.name.trim() !== s.name || Number(d.duration) !== s.duration_minutes || d.active !== s.active);
  };

  async function save(s: Service, override?: Partial<Draft>) {
    const d = { ...drafts[s.id], ...override };
    const duration = Number(d.duration);
    if (!d.name.trim()) return toast('Informe o nome do serviço.', 'error');
    if (!Number.isInteger(duration) || duration < 5 || duration > 600)
      return toast('Duração deve ser entre 5 e 600 minutos.', 'error');

    setSaving(s.id);
    const { data, error } = await supabase
      .from('services')
      .update({ name: d.name.trim(), duration_minutes: duration, active: d.active })
      .eq('id', s.id)
      .select()
      .single();
    setSaving(null);
    if (error) {
      setDrafts((x) => ({ ...x, [s.id]: toDraft(s) }));
      return toast(friendlyError(error), 'error');
    }
    const updated = data as Service;
    setItems((l) => l.map((x) => (x.id === s.id ? updated : x)));
    setDrafts((x) => ({ ...x, [s.id]: toDraft(updated) }));
    toast('Serviço atualizado.');
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setCreateError('');
    const duration = Number(newDuration);
    if (newName.trim().length < 2) return setCreateError('Informe o nome do serviço.');
    if (!Number.isInteger(duration) || duration < 5 || duration > 600)
      return setCreateError('Duração deve ser entre 5 e 600 minutos.');
    setCreating(true);
    const { error } = await supabase.from('services').insert({ name: newName.trim(), duration_minutes: duration, active: true });
    setCreating(false);
    if (error) {
      return setCreateError(/duplicate|unique/i.test(error.message) ? 'Já existe um serviço com esse nome.' : friendlyError(error));
    }
    setNewName('');
    setNewDuration('60');
    toast('Serviço criado.');
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Catálogo</p>
        <h2 className="mt-1 text-2xl text-wine-800">Serviços</h2>
        <p className="mt-1 text-sm text-ink/55">
          Serviços inativos somem do site. Mudanças de duração valem para novos agendamentos.
        </p>
      </div>

      {state === 'loading' && (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24" />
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

      {state === 'ready' && (
        <ul className="space-y-3">
          {items.map((s) => {
            const d = drafts[s.id] ?? toDraft(s);
            const isSaving = saving === s.id;
            return (
              <li key={s.id} className={`card p-4 transition sm:p-5 ${s.active ? '' : 'opacity-70'}`}>
                <div className="grid gap-3 sm:grid-cols-[1fr_120px_auto] sm:items-end">
                  <div>
                    <label className="label" htmlFor={`n-${s.id}`}>
                      Nome
                    </label>
                    <input
                      id={`n-${s.id}`}
                      className="input py-2.5"
                      value={d.name}
                      onChange={(e) => setDrafts((x) => ({ ...x, [s.id]: { ...d, name: e.target.value } }))}
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor={`d-${s.id}`}>
                      Duração (min)
                    </label>
                    <input
                      id={`d-${s.id}`}
                      type="number"
                      inputMode="numeric"
                      min={5}
                      max={600}
                      step={5}
                      className="input py-2.5 tabular-nums"
                      value={d.duration}
                      onChange={(e) => setDrafts((x) => ({ ...x, [s.id]: { ...d, duration: e.target.value } }))}
                    />
                  </div>
                  <div className="flex items-center gap-3 sm:pb-1">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={d.active}
                      disabled={isSaving}
                      onClick={() => save(s, { active: !d.active })}
                      className={`relative h-7 w-12 shrink-0 rounded-full transition ${d.active ? 'bg-wine-700' : 'bg-beige-300'}`}
                      aria-label={d.active ? 'Desativar serviço' : 'Ativar serviço'}
                    >
                      <span
                        className={`absolute top-1 h-5 w-5 rounded-full bg-cream-50 shadow transition-all ${
                          d.active ? 'left-6' : 'left-1'
                        }`}
                      />
                    </button>
                    <span className="w-12 text-xs text-ink/55">{d.active ? 'Ativo' : 'Inativo'}</span>
                    {isDirty(s) && (
                      <button onClick={() => save(s)} disabled={isSaving} className="btn-primary btn-sm">
                        {isSaving ? <Spinner /> : 'Salvar'}
                      </button>
                    )}
                    {isSaving && !isDirty(s) && <Spinner className="h-4 w-4 text-wine-700" />}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <form onSubmit={create} className="card space-y-4 border-dashed bg-transparent p-5 shadow-none sm:p-6">
        <h3 className="font-serif text-xl text-wine-800">Adicionar serviço</h3>
        <div className="grid gap-3 sm:grid-cols-[1fr_120px_auto] sm:items-end">
          <div>
            <label className="label" htmlFor="new-name">
              Nome
            </label>
            <input id="new-name" className="input py-2.5" value={newName} onChange={(e) => setNewName(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="new-duration">
              Duração (min)
            </label>
            <input
              id="new-duration"
              type="number"
              inputMode="numeric"
              min={5}
              max={600}
              step={5}
              className="input py-2.5"
              value={newDuration}
              onChange={(e) => setNewDuration(e.target.value)}
            />
          </div>
          <button type="submit" disabled={creating} className="btn-outline">
            {creating ? <Spinner /> : 'Adicionar'}
          </button>
        </div>
        {createError && <Alert tone="error">{createError}</Alert>}
      </form>
    </div>
  );
}
