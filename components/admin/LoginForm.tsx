'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Logo } from '@/components/Logo';
import { Alert, Spinner } from '@/components/ui';
import { friendlyError, supabase } from '@/lib/supabase';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Preencha e-mail e senha.');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (error) setError(friendlyError(error));
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-gradient-to-b from-cream to-beige-100 px-5 py-10">
      <div className="w-full max-w-sm animate-fade-up">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <form onSubmit={onSubmit} className="card space-y-5 p-6 sm:p-8" noValidate>
          <div className="text-center">
            <p className="eyebrow">Área restrita</p>
            <h1 className="mt-2 text-3xl text-wine-800">Entrar no painel</h1>
          </div>
          <div>
            <label htmlFor="email" className="label">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              inputMode="email"
            />
          </div>
          <div>
            <label htmlFor="password" className="label">
              Senha
            </label>
            <input
              id="password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          {error && <Alert tone="error">{error}</Alert>}
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? (
              <>
                <Spinner /> Entrando…
              </>
            ) : (
              'Entrar'
            )}
          </button>
        </form>
        <p className="mt-6 text-center">
          <Link href="/" className="text-sm text-ink/50 hover:text-wine-700">
            ← Voltar ao site
          </Link>
        </p>
      </div>
    </div>
  );
}
