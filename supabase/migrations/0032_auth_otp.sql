-- ============================================================
-- 0032_auth_otp - Email OTP verification for sign-up and password reset
--
-- Everything here is service-role only: RLS is enabled with NO
-- policies, and EXECUTE on the functions is revoked from anon /
-- authenticated, so no browser client can read or touch OTP rows.
-- OTPs are stored only as HMAC-SHA256 hashes (secret lives in the
-- server env, never in the DB). No passwords are stored at all - a
-- pending sign-up is just (email, name, requested role, code hash);
-- the real auth.users row is created by the server only AFTER the
-- code is verified.
-- ============================================================

create table if not exists public.auth_otps (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  purpose text not null check (purpose in ('signup', 'reset')),
  code_hash text not null,
  full_name text,
  requested_role text check (requested_role in ('student', 'teacher')),
  attempts int not null default 0,
  max_attempts int not null default 5,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  last_sent_at timestamptz not null default now(),
  window_started_at timestamptz not null default now(),
  window_count int not null default 1,
  -- Password-reset authorization: issued only after the OTP verifies,
  -- stored hashed, single use, short lived.
  grant_hash text,
  grant_expires_at timestamptz,
  grant_used_at timestamptz,
  created_at timestamptz not null default now(),
  unique (email, purpose)
);

create index if not exists idx_auth_otps_expires on public.auth_otps (expires_at);

create table if not exists public.auth_rate_limits (
  key text primary key,
  window_started_at timestamptz not null default now(),
  count int not null default 0
);

alter table public.auth_otps enable row level security;
alter table public.auth_rate_limits enable row level security;
revoke all on public.auth_otps from anon, authenticated;
revoke all on public.auth_rate_limits from anon, authenticated;

-- ---------- generic fixed-window rate limiter (atomic) ----------
create or replace function public.auth_rate_hit(p_key text, p_window_secs int, p_max int)
returns boolean
language plpgsql
security definer set search_path = public
as $$
declare c int;
begin
  insert into auth_rate_limits as r (key, window_started_at, count)
  values (p_key, now(), 1)
  on conflict (key) do update set
    window_started_at = case
      when r.window_started_at < now() - make_interval(secs => p_window_secs) then now()
      else r.window_started_at end,
    count = case
      when r.window_started_at < now() - make_interval(secs => p_window_secs) then 1
      else r.count + 1 end
  returning count into c;
  return c <= p_max;
end;
$$;

-- ---------- issue (or re-issue) an OTP ----------
-- Returns {status: 'sent' | 'cooldown' | 'limited', retry_after: secs}
create or replace function public.auth_otp_issue(
  p_email text, p_purpose text, p_hash text,
  p_full_name text, p_role text,
  p_ttl_secs int, p_cooldown_secs int, p_hourly_max int
) returns jsonb
language plpgsql
security definer set search_path = public
as $$
declare
  r auth_otps%rowtype;
  wait int;
begin
  -- opportunistic cleanup of long-dead rows
  delete from auth_otps where expires_at < now() - interval '1 day';
  delete from auth_rate_limits where window_started_at < now() - interval '1 day';

  select * into r from auth_otps where email = p_email and purpose = p_purpose for update;

  if not found then
    begin
      insert into auth_otps (email, purpose, code_hash, full_name, requested_role, expires_at)
      values (p_email, p_purpose, p_hash, p_full_name, p_role, now() + make_interval(secs => p_ttl_secs));
      return jsonb_build_object('status', 'sent');
    exception when unique_violation then
      return jsonb_build_object('status', 'cooldown', 'retry_after', p_cooldown_secs);
    end;
  end if;

  if now() < r.last_sent_at + make_interval(secs => p_cooldown_secs) then
    wait := ceil(extract(epoch from (r.last_sent_at + make_interval(secs => p_cooldown_secs) - now())));
    return jsonb_build_object('status', 'cooldown', 'retry_after', wait);
  end if;

  if r.window_started_at < now() - interval '1 hour' then
    r.window_started_at := now();
    r.window_count := 0;
  end if;
  if r.window_count >= p_hourly_max then
    wait := ceil(extract(epoch from (r.window_started_at + interval '1 hour' - now())));
    return jsonb_build_object('status', 'limited', 'retry_after', greatest(wait, 1));
  end if;

  update auth_otps set
    code_hash = p_hash,
    full_name = p_full_name,
    requested_role = p_role,
    attempts = 0,
    consumed_at = null,
    expires_at = now() + make_interval(secs => p_ttl_secs),
    last_sent_at = now(),
    window_started_at = r.window_started_at,
    window_count = r.window_count + 1,
    grant_hash = null, grant_expires_at = null, grant_used_at = null
  where id = r.id;

  return jsonb_build_object('status', 'sent');
end;
$$;

-- ---------- verify an OTP (atomic: row-locked, single use) ----------
-- Returns {status: 'ok' | 'invalid' | 'expired' | 'locked', full_name, requested_role}
create or replace function public.auth_otp_verify(
  p_email text, p_purpose text, p_hash text,
  p_grant_hash text, p_grant_ttl_secs int
) returns jsonb
language plpgsql
security definer set search_path = public
as $$
declare r auth_otps%rowtype;
begin
  select * into r from auth_otps where email = p_email and purpose = p_purpose for update;

  if not found or r.consumed_at is not null then
    return jsonb_build_object('status', 'invalid');
  end if;
  if r.expires_at < now() then
    return jsonb_build_object('status', 'expired');
  end if;
  if r.attempts >= r.max_attempts then
    return jsonb_build_object('status', 'locked');
  end if;

  if r.code_hash = p_hash then
    update auth_otps set
      consumed_at = now(),
      grant_hash = case when p_purpose = 'reset' then p_grant_hash else null end,
      grant_expires_at = case when p_purpose = 'reset'
        then now() + make_interval(secs => p_grant_ttl_secs) else null end,
      grant_used_at = null
    where id = r.id;
    return jsonb_build_object('status', 'ok', 'full_name', r.full_name, 'requested_role', r.requested_role);
  end if;

  update auth_otps set attempts = attempts + 1 where id = r.id;
  if r.attempts + 1 >= r.max_attempts then
    return jsonb_build_object('status', 'locked');
  end if;
  return jsonb_build_object('status', 'invalid');
end;
$$;

-- ---------- consume the reset authorization (single use) ----------
create or replace function public.auth_reset_consume(p_email text, p_grant_hash text)
returns boolean
language plpgsql
security definer set search_path = public
as $$
declare n int;
begin
  update auth_otps set grant_used_at = now()
  where email = p_email and purpose = 'reset'
    and consumed_at is not null
    and grant_hash is not null and grant_hash = p_grant_hash
    and grant_used_at is null
    and grant_expires_at > now();
  get diagnostics n = row_count;
  return n = 1;
end;
$$;

revoke all on function public.auth_rate_hit(text, int, int) from public, anon, authenticated;
revoke all on function public.auth_otp_issue(text, text, text, text, text, int, int, int) from public, anon, authenticated;
revoke all on function public.auth_otp_verify(text, text, text, text, int) from public, anon, authenticated;
revoke all on function public.auth_reset_consume(text, text) from public, anon, authenticated;
grant execute on function public.auth_rate_hit(text, int, int) to service_role;
grant execute on function public.auth_otp_issue(text, text, text, text, text, int, int, int) to service_role;
grant execute on function public.auth_otp_verify(text, text, text, text, int) to service_role;
grant execute on function public.auth_reset_consume(text, text) to service_role;
