'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { asset, SERVICE_INFO } from '@/lib/config';
import { friendlyError, isSupabaseConfigured, supabase, type Service } from '@/lib/supabase';
import { formatDuration } from '@/lib/time';
import { ArrowIcon, ClockIcon } from '../icons';
import { Alert, ConfigWarning, Skeleton } from '../ui';

const tones = [
  'from-beige-200 via-cream-100 to-beige-300',
  'from-wine-100 via-beige-100 to-beige-200',
  'from-beige-300 via-beige-100 to-cream-100',
  'from-cream-100 via-beige-200 to-wine-100',
];

export function ServicesGrid() {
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
      return;
    }
    setServices(data ?? []);
    setState('ready');
  }, []);

  useEffect(() => {
    if (isSupabaseConfigured) load();
  }, [load]);

  if (!isSupabaseConfigured) return <ConfigWarning />;

  if (state === 'loading') {
    return (
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="aspect-[3/4.2]" />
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
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {services.map((s, i) => {
        const info = SERVICE_INFO[s.name];
        return (
          <Link
            key={s.id}
            href={`/agendar?servico=${s.id}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-beige-200 bg-cream-50 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift"
          >
            <div className="relative aspect-[4/3.6] overflow-hidden">
              {info?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={asset(info.image)}
                  alt={s.name}
                  loading="lazy"
                  style={info.position ? { objectPosition: info.position } : undefined}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              ) : (
                <div className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${tones[i % tones.length]}`}>
                  <svg viewBox="0 0 120 40" className="w-1/2 text-wine-700/30 transition duration-500 group-hover:scale-110" fill="none" aria-hidden>
                    <path d="M4 30C30 4 80 2 116 22" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                    <path d="M30 34c12-6 34-8 52-2" stroke="#B8955A" strokeOpacity=".6" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </div>
              )}
              <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-cream-50/90 px-2.5 py-1 text-[11px] text-ink/70 backdrop-blur">
                <ClockIcon className="h-3 w-3 text-gold-600" /> {formatDuration(s.duration_minutes)}
              </span>
            </div>
            <div className="flex flex-1 flex-col items-center px-3 pb-5 pt-4 text-center sm:px-4">
              <h3 className="font-serif text-lg leading-tight text-wine-800 sm:text-xl">{s.name}</h3>
              {info?.description && <p className="mt-2 text-xs leading-relaxed text-ink/60 sm:text-sm">{info.description}</p>}
              <span className="mt-auto flex items-center gap-1 pt-4 text-[11px] uppercase tracking-[0.18em] text-gold-600 transition group-hover:text-wine-700">
                Agendar <ArrowIcon className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
