'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { friendlyError, isSupabaseConfigured, supabase, type Service } from '@/lib/supabase';
import { formatDuration } from '@/lib/time';
import { Alert, ConfigWarning, Skeleton } from './ui';

export function ServicesList() {
  const [services, setServices] = useState<Service[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setState('loading');
    const { data, error } = await supabase
      .from('services')
      .select('id, name, duration_minutes, active')
      .eq('active', true)
      .order('name');
    if (error) {
      setError(friendlyError(error));
      setState('error');
    } else {
      setServices(data ?? []);
      setState('ready');
    }
  }, []);

  useEffect(() => {
    if (isSupabaseConfigured) load();
  }, [load]);

  if (!isSupabaseConfigured) return <ConfigWarning />;

  if (state === 'loading') {
    return (
      <div className="space-y-3">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[72px]" />
        ))}
      </div>
    );
  }

  if (state === 'error') {
    return (
      <Alert
        tone="error"
        action={
          <button onClick={load} className="btn-outline btn-sm">
            Tentar novamente
          </button>
        }
      >
        Não foi possível carregar os serviços. {error}
      </Alert>
    );
  }

  if (!services.length) return <Alert>Nenhum serviço disponível no momento.</Alert>;

  return (
    <ul className="divide-y divide-beige-200 overflow-hidden rounded-2xl border border-beige-200 bg-cream-50">
      {services.map((s) => (
        <li key={s.id}>
          <Link
            href={`/agendar?servico=${s.id}`}
            className="group flex items-center justify-between gap-4 px-5 py-5 transition hover:bg-beige-100/60 sm:px-6"
          >
            <div>
              <p className="font-serif text-xl text-wine-800 sm:text-2xl">{s.name}</p>
              <p className="mt-0.5 text-sm text-ink/55">{formatDuration(s.duration_minutes)}</p>
            </div>
            <span className="text-xs uppercase tracking-[0.2em] text-gold-600 transition group-hover:translate-x-1 group-hover:text-wine-700">
              Agendar →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
