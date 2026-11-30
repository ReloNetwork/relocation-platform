-- Acquisition only. A lead is not a paid client or a workshop reservation.
create table if not exists public.land_ready_leads (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null,
  email text not null,
  name text not null default '',
  brief jsonb not null,
  source text not null check (source in ('ask-relo','sales-video','workshop')),
  next_step text not null check (next_step in ('workshop-ticket','workshop-reserve','sales-video')),
  service_consented_at timestamptz not null default now(),
  newsletter_consent boolean not null default false,
  newsletter_consented_at timestamptz,
  consent_version text not null,
  newsletter_consent_text text not null,
  newsletter_status text not null default 'not-requested',
  created_at timestamptz not null default now()
);
create index if not exists land_ready_leads_created on public.land_ready_leads(created_at);
alter table public.land_ready_leads enable row level security;
revoke all on table public.land_ready_leads from anon, authenticated;
grant all on public.land_ready_leads to service_role;

create table if not exists public.land_ready_signup_limits (
  ip_hash text not null,
  day date not null,
  attempts integer not null default 0,
  primary key(ip_hash, day)
);
alter table public.land_ready_signup_limits enable row level security;
revoke all on table public.land_ready_signup_limits from anon, authenticated;
grant all on public.land_ready_signup_limits to service_role;

create or replace function public.register_land_ready_lead(
  p_session_id uuid, p_email text, p_name text, p_brief jsonb, p_source text,
  p_next_step text, p_newsletter_consent boolean, p_consent_version text,
  p_consent_text text, p_ip_hash text
) returns table(allowed boolean, lead_id uuid)
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_attempts integer; v_id uuid;
begin
  insert into public.land_ready_signup_limits(ip_hash, day, attempts)
    values(p_ip_hash, (now() at time zone 'UTC')::date, 1)
    on conflict(ip_hash, day) do update set attempts = land_ready_signup_limits.attempts + 1
    returning attempts into v_attempts;
  if v_attempts > 10 then return query select false, null::uuid; return; end if;
  insert into public.land_ready_leads(session_id, email, name, brief, source, next_step,
    newsletter_consent, newsletter_consented_at, consent_version, newsletter_consent_text, newsletter_status)
  values(p_session_id, p_email, p_name, p_brief, p_source, p_next_step,
    p_newsletter_consent, case when p_newsletter_consent then now() else null end,
    p_consent_version, p_consent_text, case when p_newsletter_consent then 'pending' else 'not-requested' end)
  returning id into v_id;
  return query select true, v_id;
end;
$$;
revoke all on function public.register_land_ready_lead(uuid,text,text,jsonb,text,text,boolean,text,text,text) from public, anon, authenticated;
grant execute on function public.register_land_ready_lead(uuid,text,text,jsonb,text,text,boolean,text,text,text) to service_role;

-- Schedule alongside existing retention tasks: limits older than 90 days;
-- unconverted leads older than 24 months, subject to an active service or legal hold.
