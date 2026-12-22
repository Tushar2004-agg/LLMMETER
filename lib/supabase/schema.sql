
-- ==========================================
-- LLMMETER DATABASE SCHEMA
-- PostgreSQL / Supabase
-- ==========================================

create extension if not exists pgcrypto;

-- ==========================================
-- 1. MODEL PRICING CATALOGUE
-- ==========================================

create table if not exists public.model_pricing (
    id uuid primary key default gen_random_uuid(),
    provider text not null,
    model_id text not null,
    model_name text not null,
    quality_tier text not null
        check (quality_tier in ('frontier', 'mid', 'small')),
    input_price_per_million numeric(14,6) not null
        check (input_price_per_million >= 0),
    output_price_per_million numeric(14,6) not null
        check (output_price_per_million >= 0),
    cache_read_price_per_million numeric(14,6),
    cache_write_price_per_million numeric(14,6),
    batch_discount numeric(5,4) not null default 0
        check (batch_discount >= 0 and batch_discount <= 1),
    context_window integer,
    documentation_url text not null,
    pricing_url text not null,
    verified_at timestamptz not null,
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    unique(provider, model_id)
);

-- ==========================================
-- 2. SAVED OPTIMIZATION REPORTS
-- ==========================================

create table if not exists public.reports (
    id uuid primary key default gen_random_uuid(),
    public_id uuid not null unique default gen_random_uuid(),
    email text,
    company_name text,
    role text,
    monthly_spend_band text,
    workload jsonb not null,
    results jsonb not null,
    current_monthly_cost numeric(14,4) not null,
    optimized_monthly_cost numeric(14,4) not null,
    monthly_savings numeric(14,4) not null,
    annual_savings numeric(14,4) not null,
    created_at timestamptz not null default now()
);

create index if not exists reports_public_id_idx
on public.reports(public_id);

create index if not exists reports_created_at_idx
on public.reports(created_at desc);

-- ==========================================
-- 3. LEAD CAPTURE
-- ==========================================

create table if not exists public.leads (
    id uuid primary key default gen_random_uuid(),
    email text not null,
    company_name text,
    role text,
    monthly_spend_band text,
    report_id uuid references public.reports(id) on delete set null,
    created_at timestamptz not null default now()
);

create index if not exists leads_email_idx
on public.leads(email);

-- ==========================================
-- 4. ENABLE ROW LEVEL SECURITY
-- ==========================================

alter table public.model_pricing enable row level security;
alter table public.reports enable row level security;
alter table public.leads enable row level security;

-- ==========================================
-- 5. TABLE PERMISSIONS
-- ==========================================

revoke all on public.model_pricing
from public, anon, authenticated;

revoke all on public.reports
from public, anon, authenticated;

revoke all on public.leads
from public, anon, authenticated;

grant select, insert, update, delete
on public.model_pricing to service_role;

grant select, insert, update, delete
on public.reports to service_role;

grant select, insert, update, delete
on public.leads to service_role;

-- ==========================================
-- 6. DAILY LLM BUDGET TRACKING
-- ==========================================

create table if not exists public.llm_usage_daily (
    usage_date date primary key,
    reserved_usd numeric(14,8) not null default 0,
    actual_usd numeric(14,8) not null default 0,
    request_count integer not null default 0,
    updated_at timestamptz not null default now()
);

-- Upgrade precision for existing installations.

alter table public.llm_usage_daily
    alter column reserved_usd type numeric(14,8),
    alter column actual_usd type numeric(14,8);

alter table public.llm_usage_daily enable row level security;

-- ==========================================
-- 7. ATOMIC BUDGET RESERVATION
-- ==========================================

create or replace function public.reserve_llm_budget(
    p_day date,
    p_amount numeric,
    p_daily_limit numeric
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
    affected integer;
begin
    if p_day is null
        or p_amount is null
        or p_daily_limit is null
        or p_amount <= 0
        or p_daily_limit <= 0
        or p_amount > p_daily_limit
    then
        return false;
    end if;

    insert into public.llm_usage_daily (
        usage_date,
        reserved_usd,
        request_count
    )
    values (
        p_day,
        p_amount,
        1
    )
    on conflict (usage_date)
    do update set
        reserved_usd =
            llm_usage_daily.reserved_usd + excluded.reserved_usd,
        request_count =
            llm_usage_daily.request_count + 1,
        updated_at = now()
    where
        llm_usage_daily.reserved_usd
        + llm_usage_daily.actual_usd
        + excluded.reserved_usd <= p_daily_limit;

    get diagnostics affected = row_count;

    return affected > 0;
end;
$$;

-- ==========================================
-- 8. SETTLE ACTUAL LLM USAGE
-- ==========================================

create or replace function public.settle_llm_budget(
    p_day date,
    p_reserved numeric,
    p_actual numeric
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
    affected integer;
begin
    if p_day is null
        or p_reserved is null
        or p_reserved <= 0
        or p_actual is null
        or p_actual < 0
    then
        raise exception 'Invalid LLM budget settlement values.';
    end if;

    update public.llm_usage_daily
    set
        reserved_usd = reserved_usd - p_reserved,
        actual_usd = actual_usd + p_actual,
        updated_at = now()
    where usage_date = p_day
        and reserved_usd >= p_reserved;

    get diagnostics affected = row_count;

    if affected = 0 then
        raise exception
            'LLM budget reservation not found or insufficient reserved amount.';
    end if;
end;
$$;

-- ==========================================
-- 9. RELEASE UNUSED RESERVATION
-- ==========================================

create or replace function public.release_llm_budget(
    p_day date,
    p_reserved numeric
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
    affected integer;
begin
    if p_day is null
        or p_reserved is null
        or p_reserved <= 0
    then
        raise exception 'Invalid LLM budget release values.';
    end if;

    update public.llm_usage_daily
    set
        reserved_usd = reserved_usd - p_reserved,
        updated_at = now()
    where usage_date = p_day
        and reserved_usd >= p_reserved;

    get diagnostics affected = row_count;

    if affected = 0 then
        raise exception
            'LLM budget reservation not found or insufficient reserved amount.';
    end if;
end;
$$;

-- ==========================================
-- 10. API RATE LIMIT TRACKING
-- ==========================================

create table if not exists public.api_rate_limits (
    rate_key text not null,
    window_start timestamptz not null,
    request_count integer not null default 0,
    primary key (rate_key, window_start)
);

alter table public.api_rate_limits enable row level security;

-- ==========================================
-- 11. ATOMIC API RATE LIMIT CHECK
-- ==========================================

create or replace function public.consume_api_rate_limit(
    p_key text,
    p_window_seconds integer,
    p_max_requests integer
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
    bucket timestamptz;
    affected integer;
begin
    if p_key is null
        or p_window_seconds is null
        or p_max_requests is null
        or p_window_seconds <= 0
        or p_max_requests <= 0
    then
        return false;
    end if;

    bucket := to_timestamp(
        floor(extract(epoch from now()) / p_window_seconds)
        * p_window_seconds
    );

    insert into public.api_rate_limits (
        rate_key,
        window_start,
        request_count
    )
    values (
        p_key,
        bucket,
        1
    )
    on conflict (rate_key, window_start)
    do update set
        request_count = api_rate_limits.request_count + 1
    where api_rate_limits.request_count < p_max_requests;

    get diagnostics affected = row_count;

    return affected > 0;
end;
$$;

-- ==========================================
-- 12. PRIVATE TABLE PERMISSIONS
-- ==========================================

revoke all on public.llm_usage_daily
from public, anon, authenticated;

revoke all on public.api_rate_limits
from public, anon, authenticated;

-- ==========================================
-- 13. FUNCTION EXECUTION PERMISSIONS
-- ==========================================

revoke all on function
public.reserve_llm_budget(date, numeric, numeric)
from public, anon, authenticated;

revoke all on function
public.settle_llm_budget(date, numeric, numeric)
from public, anon, authenticated;

revoke all on function
public.release_llm_budget(date, numeric)
from public, anon, authenticated;

revoke all on function
public.consume_api_rate_limit(text, integer, integer)
from public, anon, authenticated;

grant execute on function
public.reserve_llm_budget(date, numeric, numeric)
to service_role;

grant execute on function
public.settle_llm_budget(date, numeric, numeric)
to service_role;

grant execute on function
public.release_llm_budget(date, numeric)
to service_role;

grant execute on function
public.consume_api_rate_limit(text, integer, integer)
to service_role;

-- ==========================================
-- END OF LLMMETER SCHEMA
-- ==========================================
