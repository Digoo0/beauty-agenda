-- =====================================================================
-- Beauty Agenda — schema, regras de agenda, RLS e seed
-- Rode no Supabase: SQL Editor > New query > colar tudo > Run
-- (ou `supabase db push` se usar a CLI)
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------
create table if not exists public.services (
  id               uuid primary key default gen_random_uuid(),
  name             text not null unique check (char_length(trim(name)) between 2 and 80),
  duration_minutes integer not null check (duration_minutes between 5 and 600),
  active           boolean not null default true,
  created_at       timestamptz not null default now()
);

create table if not exists public.appointments (
  id           uuid primary key default gen_random_uuid(),
  service_id   uuid not null references public.services(id) on delete restrict,
  client_name  text not null check (char_length(trim(client_name)) between 2 and 120),
  client_phone text not null check (client_phone ~ '^[0-9]{10,13}$'),
  date         date not null,
  start_time   time not null,
  end_time     time not null,
  status       text not null default 'confirmed'
               check (status in ('confirmed', 'completed', 'cancelled')),
  created_at   timestamptz not null default now(),
  constraint appointments_time_order check (end_time > start_time)
);

create index if not exists appointments_date_status_idx
  on public.appointments (date, status, start_time);

create table if not exists public.blocked_slots (
  id         uuid primary key default gen_random_uuid(),
  date       date not null,
  start_time time,           -- null = dia inteiro
  end_time   time,           -- null = dia inteiro
  reason     text,
  created_at timestamptz not null default now(),
  constraint blocked_slots_range check (
    (start_time is null and end_time is null)
    or (start_time is not null and end_time is not null and end_time > start_time)
  )
);

create index if not exists blocked_slots_date_idx on public.blocked_slots (date);

-- ---------------------------------------------------------------------
-- Regras de negócio (fonte da verdade — o frontend replica em lib/schedule.ts)
--   * Funcionamento: 10:00 às 20:00 (fuso America/Sao_Paulo)
--   * Intervalo obrigatório de 20 min após cada atendimento
--   * início + duração + 20 min <= 20:00
--   * Sem sobreposição com agendamentos confirmados (+ intervalo) nem bloqueios
-- ---------------------------------------------------------------------
create or replace function public.appointments_validate()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  c_open    constant int := 10 * 60;   -- 10:00 em minutos
  c_close   constant int := 20 * 60;   -- 20:00 em minutos
  c_buffer  constant int := 20;        -- intervalo entre atendimentos
  v_duration int;
  v_active   boolean;
  v_start    int;
  v_end      int;
  v_now      timestamp := now() at time zone 'America/Sao_Paulo';
begin
  -- Apenas agendamentos confirmados ocupam a agenda.
  if new.status <> 'confirmed' then
    return new;
  end if;

  -- Mudança que não mexe em data/horário/serviço (ex.: editar nome) não revalida.
  if tg_op = 'UPDATE'
     and old.status = 'confirmed'
     and new.date = old.date
     and new.start_time = old.start_time
     and new.service_id = old.service_id then
    new.end_time := old.end_time;
    return new;
  end if;

  select duration_minutes, active into v_duration, v_active
  from services where id = new.service_id;

  if not found then
    raise exception 'Serviço não encontrado.' using errcode = 'P0001';
  end if;
  if tg_op = 'INSERT' and not v_active then
    raise exception 'Este serviço não está disponível no momento.' using errcode = 'P0001';
  end if;

  v_start := (extract(epoch from new.start_time) / 60)::int;
  v_end   := v_start + v_duration;

  if v_start < c_open or v_end + c_buffer > c_close then
    raise exception 'Horário fora do período de atendimento (10h às 20h).' using errcode = 'P0001';
  end if;

  -- end_time é sempre derivado da duração do serviço (cliente não define).
  new.end_time := make_time(v_end / 60, v_end % 60, 0);

  if (new.date + new.start_time) <= v_now then
    raise exception 'Este horário já passou. Escolha outro.' using errcode = 'P0001';
  end if;

  -- Serializa reservas do mesmo dia para evitar corrida entre dois clientes.
  perform pg_advisory_xact_lock(hashtext('appointments:' || new.date::text));

  if exists (
    select 1 from blocked_slots b
    where b.date = new.date
      and (b.start_time is null
           or (new.start_time < b.end_time and new.end_time > b.start_time))
  ) then
    raise exception 'Este horário está bloqueado na agenda.' using errcode = 'P0001';
  end if;

  if exists (
    select 1 from appointments a
    where a.date = new.date
      and a.status = 'confirmed'
      and a.id <> new.id
      and new.start_time < a.end_time + make_interval(mins => c_buffer)
      and a.start_time < new.end_time + make_interval(mins => c_buffer)
  ) then
    raise exception 'Este horário acabou de ser reservado. Escolha outro.' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists appointments_validate_trg on public.appointments;
create trigger appointments_validate_trg
  before insert or update on public.appointments
  for each row execute function public.appointments_validate();

-- ---------------------------------------------------------------------
-- RPCs públicas
-- ---------------------------------------------------------------------

-- Horários ocupados de um dia, SEM dados pessoais (para a agenda pública).
create or replace function public.get_unavailable(p_date date)
returns table (start_time time, end_time time, kind text)
language sql
stable
security definer
set search_path = public
as $$
  select a.start_time, a.end_time, 'appointment'::text
  from appointments a
  where a.date = p_date and a.status = 'confirmed'
  union all
  select b.start_time, b.end_time, 'block'::text
  from blocked_slots b
  where b.date = p_date;
$$;

-- Cria o agendamento e devolve o resumo (o público não tem SELECT em appointments).
create or replace function public.book_appointment(
  p_service_id   uuid,
  p_client_name  text,
  p_client_phone text,
  p_date         date,
  p_start_time   time
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v appointments;
begin
  insert into appointments (service_id, client_name, client_phone, date, start_time, end_time, status)
  values (
    p_service_id,
    trim(p_client_name),
    regexp_replace(coalesce(p_client_phone, ''), '\D', '', 'g'),
    p_date,
    p_start_time,
    p_start_time, -- recalculado pelo trigger
    'confirmed'
  )
  returning * into v;

  return json_build_object(
    'id', v.id,
    'date', v.date,
    'start_time', v.start_time,
    'end_time', v.end_time
  );
end;
$$;

revoke all on function public.get_unavailable(date) from public;
revoke all on function public.book_appointment(uuid, text, text, date, time) from public;
grant execute on function public.get_unavailable(date) to anon, authenticated;
grant execute on function public.book_appointment(uuid, text, text, date, time) to anon, authenticated;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.services      enable row level security;
alter table public.appointments  enable row level security;
alter table public.blocked_slots enable row level security;

-- services: público lê apenas os ativos; admin faz tudo
drop policy if exists "services_public_read" on public.services;
create policy "services_public_read" on public.services
  for select to anon using (active = true);

drop policy if exists "services_admin_all" on public.services;
create policy "services_admin_all" on public.services
  for all to authenticated using (true) with check (true);

-- appointments: público só insere (status confirmado); sem leitura pública
drop policy if exists "appointments_public_insert" on public.appointments;
create policy "appointments_public_insert" on public.appointments
  for insert to anon with check (status = 'confirmed');

drop policy if exists "appointments_admin_all" on public.appointments;
create policy "appointments_admin_all" on public.appointments
  for all to authenticated using (true) with check (true);

-- blocked_slots: somente admin (público consulta via get_unavailable)
drop policy if exists "blocked_admin_all" on public.blocked_slots;
create policy "blocked_admin_all" on public.blocked_slots
  for all to authenticated using (true) with check (true);

-- ---------------------------------------------------------------------
-- Seed: catálogo inicial
-- ---------------------------------------------------------------------
insert into public.services (name, duration_minutes, active) values
  ('Brow Lamination', 60, true),
  ('Lash Lifting', 60, true),
  ('Design de Sobrancelhas (sem henna)', 40, true),
  ('Design + Henna', 50, true)
on conflict (name) do nothing;
