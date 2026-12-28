'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Calendar } from '@/components/Calendar';
import { Logo } from '@/components/Logo';
import { TimeSlots } from '@/components/TimeSlots';
import { Alert, ConfigWarning, Skeleton, Spinner, WhatsAppIcon } from '@/components/ui';
import { SCHEDULE, STUDIO } from '@/lib/config';
import { isValidBRPhone, maskPhone, onlyDigits, whatsappLink } from '@/lib/phone';
import { computeAvailableSlots, endTimeFor, toBusy, type Busy } from '@/lib/schedule';
import { friendlyError, isSupabaseConfigured, supabase, type Service } from '@/lib/supabase';
import { addDays, formatDateLong, formatDuration, hhmm, nowInStudio } from '@/lib/time';

const STEPS = ['Serviço', 'Data e horário', 'Seus dados', 'Confirmado'];

type Booking = { id: string; date: string; start_time: string; end_time: string };

export default function AgendarPage() {
  const [step, setStep] = useState(0);

  // Serviços
  const [services, setServices] = useState<Service[]>([]);
  const [servicesState, setServicesState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [servicesError, setServicesError] = useState('');
  const [service, setService] = useState<Service | null>(null);

  // Data / horário
  const [now, setNow] = useState(() => nowInStudio());
  const [date, setDate] = useState<string | null>(null);
  const [busy, setBusy] = useState<Busy[]>([]);
  const [slotsState, setSlotsState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [slotsError, setSlotsError] = useState('');
  const [time, setTime] = useState<string | null>(null);
  const [conflictMsg, setConflictMsg] = useState('');

  // Dados do cliente
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [booking, setBooking] = useState<Booking | null>(null);

  const topRef = useRef<HTMLDivElement>(null);
  const goTo = (s: number) => {
    setStep(s);
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // ---- carregar serviços
  const loadServices = useCallback(async () => {
    setServicesState('loading');
    const { data, error } = await supabase
      .from('services')
      .select('id, name, duration_minutes, active')
      .eq('active', true)
      .order('name');
    if (error) {
      setServicesError(friendlyError(error));
      setServicesState('error');
      return;
    }
    const list = data ?? [];
    setServices(list);
    setServicesState('ready');
    const pre = new URLSearchParams(window.location.search).get('servico');
    const found = pre && list.find((s) => s.id === pre);
    if (found) {
      setService(found);
      setStep(1);
    }
  }, []);

  useEffect(() => {
    if (isSupabaseConfigured) loadServices();
  }, [loadServices]);

  // ---- carregar ocupação do dia
  const loadBusy = useCallback(async (d: string) => {
    setSlotsState('loading');
    setNow(nowInStudio());
    const { data, error } = await supabase.rpc('get_unavailable', { p_date: d });
    if (error) {
      setSlotsError(friendlyError(error));
      setSlotsState('error');
      return;
    }
    setBusy(toBusy(data ?? []));
    setSlotsState('ready');
  }, []);

  useEffect(() => {
    if (date) loadBusy(date);
  }, [date, loadBusy]);

  const slots = useMemo(
    () =>
      service && date && slotsState === 'ready'
        ? computeAvailableSlots({ dateISO: date, durationMinutes: service.duration_minutes, busy, now })
        : [],
    [service, date, busy, now, slotsState],
  );

  // Se o horário escolhido deixou de existir (ex.: troca de serviço), limpa a seleção.
  useEffect(() => {
    if (time && slotsState === 'ready' && !slots.includes(time)) setTime(null);
  }, [slots, time, slotsState]);

  const minDate = now.dateISO;
  const maxDate = addDays(now.dateISO, SCHEDULE.maxDaysAhead);

  // ---- validação
  const nameValid = name.trim().length >= 3;
  const phoneValid = isValidBRPhone(phone);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!nameValid || !phoneValid || !service || !date || !time) return;
    setSubmitting(true);
    setSubmitError('');
    const { data, error } = await supabase.rpc('book_appointment', {
      p_service_id: service.id,
      p_client_name: name.trim(),
      p_client_phone: onlyDigits(phone),
      p_date: date,
      p_start_time: time,
    });
    setSubmitting(false);
    if (error) {
      const msg = friendlyError(error);
      if (/reservado|bloqueado|passou|período/i.test(msg)) {
        // Horário foi ocupado enquanto o cliente preenchia: volta para a escolha.
        setConflictMsg(msg);
        setTime(null);
        loadBusy(date);
        goTo(1);
      } else {
        setSubmitError(msg);
      }
      return;
    }
    setBooking(data as Booking);
    goTo(3);
  }

  function restart() {
    setService(null);
    setDate(null);
    setTime(null);
    setName('');
    setPhone('');
    setTouched(false);
    setBooking(null);
    setConflictMsg('');
    goTo(0);
  }

  const summaryText =
    booking && service
      ? `Olá! Acabei de agendar pelo site:\n\n` +
        `✨ ${service.name}\n` +
        `📅 ${formatDateLong(booking.date)}\n` +
        `🕐 ${hhmm(booking.start_time)} às ${hhmm(booking.end_time)}\n` +
        `👤 ${name.trim()}\n\nPoderia confirmar, por favor?`
      : '';

  return (
    <div className="min-h-dvh pb-16">
      <header className="border-b border-beige-200/70 bg-cream/85 backdrop-blur-md">
        <div className="container-page flex h-16 items-center justify-between sm:h-20">
          <Logo compact />
          <Link href="/" className="text-sm text-ink/60 hover:text-wine-700">
            ← Voltar
          </Link>
        </div>
      </header>

      <div ref={topRef} className="container-page max-w-2xl scroll-mt-4 pt-8 sm:pt-12">
        <p className="eyebrow text-center">Agendamento online</p>
        <h1 className="mt-3 text-center text-4xl text-wine-800 sm:text-5xl">Reserve seu horário</h1>

        {/* Progresso */}
        <ol className="mt-8 grid grid-cols-4 gap-2" aria-label="Etapas">
          {STEPS.map((label, i) => (
            <li key={label} className="text-center">
              <div
                className={`h-1 rounded-full transition-colors duration-500 ${i <= step ? 'bg-wine-700' : 'bg-beige-200'}`}
              />
              <span
                className={`mt-2 hidden text-[11px] uppercase tracking-[0.14em] sm:block ${
                  i === step ? 'text-wine-700' : 'text-ink/40'
                }`}
              >
                {label}
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-center text-xs uppercase tracking-[0.18em] text-ink/50 sm:hidden">
          {step + 1}/4 · {STEPS[step]}
        </p>

        <div className="mt-8">
          {!isSupabaseConfigured && <ConfigWarning />}

          {/* ETAPA 1 — Serviço */}
          {step === 0 && isSupabaseConfigured && (
            <section key="s0" className="animate-fade-up">
              <h2 className="mb-4 text-2xl text-wine-800">Qual serviço você deseja?</h2>
              {servicesState === 'loading' && (
                <div className="space-y-3">
                  {[0, 1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-[76px]" />
                  ))}
                </div>
              )}
              {servicesState === 'error' && (
                <Alert
                  tone="error"
                  action={
                    <button onClick={loadServices} className="btn-outline btn-sm">
                      Tentar novamente
                    </button>
                  }
                >
                  {servicesError}
                </Alert>
              )}
              {servicesState === 'ready' && !services.length && <Alert>Nenhum serviço disponível no momento.</Alert>}
              {servicesState === 'ready' && (
                <div className="space-y-3">
                  {services.map((s) => {
                    const selected = service?.id === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setService(s);
                          goTo(1);
                        }}
                        className={`flex w-full items-center justify-between rounded-2xl border px-5 py-4 text-left transition ${
                          selected
                            ? 'border-wine-700 bg-wine-50 shadow-lift'
                            : 'border-beige-200 bg-cream-50 hover:border-gold-400 hover:shadow-soft'
                        }`}
                      >
                        <span>
                          <span className="block font-serif text-xl text-wine-800">{s.name}</span>
                          <span className="text-sm text-ink/55">{formatDuration(s.duration_minutes)}</span>
                        </span>
                        <span
                          className={`grid h-6 w-6 place-items-center rounded-full border text-xs ${
                            selected ? 'border-wine-700 bg-wine-700 text-cream-50' : 'border-beige-300'
                          }`}
                        >
                          {selected && '✓'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* ETAPA 2 — Data e horário */}
          {step === 1 && service && (
            <section key="s1" className="animate-fade-up space-y-6">
              <SelectedService service={service} onChange={() => goTo(0)} />

              {conflictMsg && (
                <Alert tone="error">
                  {conflictMsg} Os horários abaixo já estão atualizados.
                </Alert>
              )}

              <div className="card p-5 sm:p-6">
                <h2 className="mb-4 text-2xl text-wine-800">Escolha o dia</h2>
                <Calendar
                  value={date}
                  onChange={(d) => {
                    setDate(d);
                    setTime(null);
                    setConflictMsg('');
                  }}
                  minDate={minDate}
                  maxDate={maxDate}
                />
              </div>

              {date && (
                <div className="card p-5 sm:p-6">
                  <h2 className="text-2xl text-wine-800">Horários disponíveis</h2>
                  <p className="mb-5 mt-1 text-sm text-ink/55 first-letter:uppercase">{formatDateLong(date)}</p>

                  {slotsState === 'loading' && (
                    <div className="flex items-center gap-3 py-6 text-sm text-ink/60">
                      <Spinner /> Buscando horários livres…
                    </div>
                  )}
                  {slotsState === 'error' && (
                    <Alert
                      tone="error"
                      action={
                        <button onClick={() => loadBusy(date)} className="btn-outline btn-sm">
                          Tentar novamente
                        </button>
                      }
                    >
                      {slotsError}
                    </Alert>
                  )}
                  {slotsState === 'ready' && !slots.length && (
                    <Alert>Não há horários livres neste dia para este serviço. Que tal escolher outra data?</Alert>
                  )}
                  {slotsState === 'ready' && slots.length > 0 && (
                    <TimeSlots slots={slots} value={time} onChange={setTime} />
                  )}
                </div>
              )}

              <StepNav
                onBack={() => goTo(0)}
                onNext={() => {
                  setConflictMsg('');
                  goTo(2);
                }}
                nextDisabled={!date || !time}
              />
            </section>
          )}

          {/* ETAPA 3 — Dados */}
          {step === 2 && service && date && time && (
            <form key="s2" onSubmit={submit} className="animate-fade-up space-y-6" noValidate>
              <div className="card divide-y divide-beige-200">
                <SummaryRow label="Serviço" value={service.name} />
                <SummaryRow label="Data" value={formatDateLong(date)} capitalize />
                <SummaryRow
                  label="Horário"
                  value={`${time} às ${endTimeFor(time, service.duration_minutes)}`}
                  action={
                    <button type="button" onClick={() => goTo(1)} className="text-xs text-gold-600 hover:text-wine-700">
                      Alterar
                    </button>
                  }
                />
              </div>

              <div className="card space-y-5 p-5 sm:p-6">
                <h2 className="text-2xl text-wine-800">Seus dados</h2>
                <div>
                  <label htmlFor="name" className="label">
                    Nome completo
                  </label>
                  <input
                    id="name"
                    className={`input ${touched && !nameValid ? 'input-error' : ''}`}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    placeholder="Como devemos te chamar?"
                    maxLength={120}
                  />
                  {touched && !nameValid && <p className="mt-1.5 text-xs text-wine-600">Informe seu nome completo.</p>}
                </div>
                <div>
                  <label htmlFor="phone" className="label">
                    WhatsApp / Telefone
                  </label>
                  <input
                    id="phone"
                    className={`input ${touched && !phoneValid ? 'input-error' : ''}`}
                    value={phone}
                    onChange={(e) => setPhone(maskPhone(e.target.value))}
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder="(11) 98765-4321"
                  />
                  {touched && !phoneValid && (
                    <p className="mt-1.5 text-xs text-wine-600">Informe um número válido com DDD.</p>
                  )}
                </div>
              </div>

              {submitError && <Alert tone="error">{submitError}</Alert>}

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                <button type="button" onClick={() => goTo(1)} className="btn-ghost" disabled={submitting}>
                  ← Voltar
                </button>
                <button type="submit" className="btn-primary sm:min-w-[220px]" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Spinner /> Confirmando…
                    </>
                  ) : (
                    'Confirmar agendamento'
                  )}
                </button>
              </div>
            </form>
          )}

          {/* ETAPA 4 — Confirmação */}
          {step === 3 && booking && service && (
            <section key="s3" className="animate-fade-up text-center">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-gold-400 bg-gold-200/40 text-2xl text-wine-700">
                ✓
              </div>
              <h2 className="mt-5 text-4xl text-wine-800">Horário reservado!</h2>
              <p className="mx-auto mt-3 max-w-sm text-ink/65">
                Obrigada, {name.trim().split(' ')[0]}! Seu atendimento está agendado. Te esperamos com carinho.
              </p>

              <div className="card mx-auto mt-8 max-w-md divide-y divide-beige-200 text-left">
                <SummaryRow label="Serviço" value={service.name} />
                <SummaryRow label="Data" value={formatDateLong(booking.date)} capitalize />
                <SummaryRow label="Horário" value={`${hhmm(booking.start_time)} às ${hhmm(booking.end_time)}`} />
                <SummaryRow label="Nome" value={name.trim()} />
              </div>

              <div className="mx-auto mt-8 flex max-w-md flex-col gap-3">
                <a
                  href={whatsappLink(STUDIO.whatsapp || null, summaryText)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary py-4"
                >
                  <WhatsAppIcon className="h-5 w-5" /> Enviar confirmação no WhatsApp
                </a>
                <button onClick={restart} className="btn-ghost">
                  Fazer outro agendamento
                </button>
                <Link href="/" className="text-sm text-ink/50 hover:text-wine-700">
                  Voltar ao início
                </Link>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function SelectedService({ service, onChange }: { service: Service; onChange: () => void }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-beige-200 bg-beige-100/70 px-5 py-4">
      <div>
        <p className="label mb-1">Serviço escolhido</p>
        <p className="font-serif text-xl text-wine-800">
          {service.name} <span className="font-sans text-sm text-ink/50">· {formatDuration(service.duration_minutes)}</span>
        </p>
      </div>
      <button type="button" onClick={onChange} className="text-xs text-gold-600 hover:text-wine-700">
        Alterar
      </button>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  capitalize,
  action,
}: {
  label: string;
  value: string;
  capitalize?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4">
      <span className="label mb-0">{label}</span>
      <span className="flex items-center gap-3 text-right">
        <span className={`text-ink ${capitalize ? 'first-letter:uppercase' : ''}`}>{value}</span>
        {action}
      </span>
    </div>
  );
}

function StepNav({ onBack, onNext, nextDisabled }: { onBack: () => void; onNext: () => void; nextDisabled: boolean }) {
  return (
    <div className="sticky bottom-0 -mx-5 flex gap-3 border-t border-beige-200 bg-cream/95 px-5 py-4 backdrop-blur sm:static sm:mx-0 sm:justify-between sm:border-0 sm:bg-transparent sm:px-0">
      <button type="button" onClick={onBack} className="btn-ghost">
        ← Voltar
      </button>
      <button type="button" onClick={onNext} disabled={nextDisabled} className="btn-primary flex-1 sm:flex-none sm:min-w-[200px]">
        Continuar
      </button>
    </div>
  );
}
