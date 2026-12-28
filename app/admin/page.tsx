'use client';

import type { Session } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { AgendaTab } from '@/components/admin/AgendaTab';
import { BlocksTab } from '@/components/admin/BlocksTab';
import { LoginForm } from '@/components/admin/LoginForm';
import { ServicesTab } from '@/components/admin/ServicesTab';
import { Logo } from '@/components/Logo';
import { ToastProvider } from '@/components/Toast';
import { ConfigWarning, Spinner } from '@/components/ui';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

const TABS = [
  { id: 'agenda', label: 'Agenda' },
  { id: 'bloqueios', label: 'Bloqueios' },
  { id: 'servicos', label: 'Serviços' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState<TabId>('agenda');
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setChecking(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (checking) {
    return (
      <div className="grid min-h-dvh place-items-center text-wine-700">
        <Spinner className="h-6 w-6" />
      </div>
    );
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="container-page grid min-h-dvh max-w-md place-items-center">
        <ConfigWarning />
      </div>
    );
  }

  if (!session) return <LoginForm />;

  async function signOut() {
    setSigningOut(true);
    await supabase.auth.signOut();
    setSigningOut(false);
  }

  return (
    <ToastProvider>
      <div className="min-h-dvh bg-cream pb-24">
        <header className="sticky top-0 z-30 border-b border-beige-200 bg-cream/90 backdrop-blur-md">
          <div className="container-page flex h-16 items-center justify-between">
            <Logo href="/admin" compact />
            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-ink/50 sm:inline">{session.user.email}</span>
              <button onClick={signOut} disabled={signingOut} className="btn-ghost btn-sm">
                {signingOut ? <Spinner /> : 'Sair'}
              </button>
            </div>
          </div>
          <nav className="container-page flex gap-1 overflow-x-auto pb-2" aria-label="Seções do painel">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                aria-current={tab === t.id ? 'page' : undefined}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-sm transition ${
                  tab === t.id ? 'bg-wine-700 text-cream-50' : 'text-ink/60 hover:bg-beige-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </header>

        <main className="container-page max-w-3xl pt-6">
          {tab === 'agenda' && <AgendaTab />}
          {tab === 'bloqueios' && <BlocksTab />}
          {tab === 'servicos' && <ServicesTab />}
        </main>
      </div>
    </ToastProvider>
  );
}
