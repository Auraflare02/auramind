-- ============================================================
-- AuraMind Bolna.ai Calling & Meta WhatsApp Cloud API Integration
-- Migration: 20261208_bolna_meta_integration.sql
-- ============================================================

-- 1. Ensure profiles supports phone_number and subscription tracking
alter table if exists public.profiles
  add column if not exists phone_number text,
  add column if not exists username text,
  add column if not exists auramind_id text,
  add column if not exists subscription_tier text not null default 'gold',
  add column if not exists subscription_status text not null default 'active',
  add column if not exists subscription_started_at timestamptz not null default now(),
  add column if not exists subscription_renews_at timestamptz not null default (now() + interval '30 days'),
  add column if not exists ai_calls_used_this_month integer not null default 0;

alter table if exists public.profiles
  drop constraint if exists profiles_subscription_tier_check;
alter table if exists public.profiles
  add constraint profiles_subscription_tier_check
  check (subscription_tier in ('gold', 'platinum', 'diamond', 'beta', 'platinum_beta'));

alter table if exists public.profiles
  drop constraint if exists profiles_subscription_status_check;
alter table if exists public.profiles
  add constraint profiles_subscription_status_check
  check (subscription_status in ('active', 'trialing', 'past_due', 'canceled', 'expired'));

create index if not exists idx_profiles_phone_number on public.profiles(phone_number);
create index if not exists idx_profiles_subscription_tier on public.profiles(subscription_tier);

-- 2. Subscription Audit History Table
create table if not exists public.user_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tier text not null check (tier in ('free', 'gold', 'platinum', 'diamond', 'beta', 'platinum_beta')),
  status text not null default 'active',
  billing_cycle text not null default 'monthly' check (billing_cycle in ('monthly', 'annual')),
  started_at timestamptz not null default now(),
  renews_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_user_subscriptions_user on public.user_subscriptions(user_id, created_at desc);

-- 3. Payment Requests Table (text primary key supports pay_... and UUIDs)
create table if not exists public.payment_requests (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  user_email text not null,
  user_name text,
  username text,
  auramind_id text,
  tier text not null check (tier in ('gold', 'platinum', 'diamond', 'beta', 'platinum_beta')),
  billing_cycle text not null default 'monthly' check (billing_cycle in ('monthly', 'annual')),
  amount integer not null,
  currency text not null default 'INR',
  transaction_id text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  notes text,
  reviewed_by text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payment_requests_user on public.payment_requests(user_id, created_at desc);
create index if not exists idx_payment_requests_status on public.payment_requests(status);
create index if not exists idx_payment_requests_tx on public.payment_requests(transaction_id);

-- 4. Platinum Beta Access Table
create table if not exists public.platinum_beta_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payment_status text not null default 'approved' check (payment_status in ('approved', 'pending', 'rejected')),
  beta_activation_date timestamptz not null default now(),
  beta_expiry_date timestamptz not null default (now() + interval '20 days'),
  plan_type text not null default 'platinum_beta',
  max_active_goals integer not null default 3,
  max_friends integer not null default 15,
  ai_call_allowance integer not null default 20,
  total_call_credits integer not null default 20,
  ai_calls_consumed integer not null default 0,
  max_call_duration_seconds integer not null default 90,
  total_call_duration_seconds integer not null default 0,
  whatsapp_messages_sent integer not null default 0,
  payment_reference text,
  whatsapp_eligible boolean not null default true,
  calendar_eligible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_platinum_beta_expiry on public.platinum_beta_access(beta_expiry_date);

-- 5. Bolna.ai Call Logs Table
create table if not exists public.call_logs (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  goal_request_id uuid references public.requests(id) on delete set null,
  external_call_id text,
  agent_id text,
  recipient_phone text,
  tier text not null default 'platinum_beta',
  duration_seconds integer not null default 0,
  max_allowed_seconds integer not null default 90,
  cost_inr numeric(8, 2) not null default 0.00,
  provider text not null default 'bolna_ai',
  status text not null default 'initiated' check (status in ('initiated', 'in_progress', 'completed', 'failed', 'terminated_limit', 'rejected_budget', 'rejected_quota', 'no_answer')),
  transcript text,
  summary text,
  webhook_payload jsonb,
  failure_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_call_logs_user on public.call_logs(user_id, created_at desc);
create index if not exists idx_call_logs_status on public.call_logs(status);
create index if not exists idx_call_logs_external_id on public.call_logs(external_call_id);

-- 6. Meta WhatsApp Cloud API Logs Table
create table if not exists public.whatsapp_logs (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  goal_request_id uuid references public.requests(id) on delete set null,
  external_message_id text,
  recipient_phone text,
  tier text not null default 'platinum_beta',
  message_type text not null default 'checkin_prompt',
  delivery_status text not null default 'sent',
  cost_inr numeric(6, 2) not null default 0.80,
  status text not null default 'delivered' check (status in ('delivered', 'failed', 'blocked_quiet_hours', 'blocked_optout', 'blocked_budget')),
  failure_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_whatsapp_logs_user on public.whatsapp_logs(user_id, created_at desc);
create index if not exists idx_whatsapp_logs_wamid on public.whatsapp_logs(external_message_id);

-- 7. Global Spending & Emergency Kill Switch State
create table if not exists public.system_spending_state (
  id text primary key default 'global_beta',
  budget_ceiling_inr numeric(10, 2) not null default 30000.00,
  total_call_cost numeric(10, 2) not null default 0.00,
  total_whatsapp_cost numeric(10, 2) not null default 0.00,
  total_ai_cost numeric(10, 2) not null default 0.00,
  emergency_calling_kill_switch boolean not null default false,
  emergency_whatsapp_kill_switch boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.system_spending_state (id, budget_ceiling_inr, total_call_cost, total_whatsapp_cost, total_ai_cost)
values ('global_beta', 30000.00, 0.00, 0.00, 0.00)
on conflict (id) do nothing;

-- 8. User Communication Preferences & Calling Schedule
create table if not exists public.user_communication_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  phone_number text,
  whatsapp_opt_in boolean not null default false,
  calling_opt_in boolean not null default false,
  preferred_calling_start text not null default '10:00',
  preferred_calling_end text not null default '20:00',
  quiet_hours_start text not null default '22:00',
  quiet_hours_end text not null default '08:00',
  preferred_language text not null default 'hi' check (preferred_language in ('hi', 'en')),
  timezone text not null default 'Asia/Kolkata',
  whatsapp_template_name text,
  last_checkin_sent_at timestamptz,
  last_call_triggered_at timestamptz,
  updated_at timestamptz not null default now()
);

create index if not exists idx_user_comm_prefs_phone on public.user_communication_preferences(phone_number);

-- 9. Feedback Submissions Table (if not yet created)
create table if not exists public.feedback_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  user_email text not null,
  user_name text,
  category text not null check (category in ('bug', 'feature_request', 'ai_quality', 'timetable', 'ux', 'performance', 'other')),
  feature text,
  description text not null,
  satisfaction_rating integer check (satisfaction_rating between 1 and 5),
  priority text not null default 'medium' check (priority in ('critical', 'high', 'medium', 'low')),
  status text not null default 'open' check (status in ('open', 'in_review', 'resolved', 'closed')),
  admin_notes text,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. Row Level Security Policies (Idempotent)
alter table public.user_subscriptions enable row level security;
alter table public.payment_requests enable row level security;
alter table public.platinum_beta_access enable row level security;
alter table public.call_logs enable row level security;
alter table public.whatsapp_logs enable row level security;
alter table public.system_spending_state enable row level security;
alter table public.user_communication_preferences enable row level security;
alter table public.feedback_submissions enable row level security;

drop policy if exists "Users can read own subscriptions" on public.user_subscriptions;
create policy "Users can read own subscriptions" on public.user_subscriptions for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Service role full access to user_subscriptions" on public.user_subscriptions;
create policy "Service role full access to user_subscriptions" on public.user_subscriptions for all to service_role using (true) with check (true);

drop policy if exists "Users can read own payment requests" on public.payment_requests;
create policy "Users can read own payment requests" on public.payment_requests for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users can insert own payment requests" on public.payment_requests;
create policy "Users can insert own payment requests" on public.payment_requests for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Service role full access to payment_requests" on public.payment_requests;
create policy "Service role full access to payment_requests" on public.payment_requests for all to service_role using (true) with check (true);

drop policy if exists "Users can read own platinum beta access" on public.platinum_beta_access;
create policy "Users can read own platinum beta access" on public.platinum_beta_access for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Service role full access to platinum_beta_access" on public.platinum_beta_access;
create policy "Service role full access to platinum_beta_access" on public.platinum_beta_access for all to service_role using (true) with check (true);

drop policy if exists "Users can view own call logs" on public.call_logs;
create policy "Users can view own call logs" on public.call_logs for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Service role full access to call_logs" on public.call_logs;
create policy "Service role full access to call_logs" on public.call_logs for all to service_role using (true) with check (true);

drop policy if exists "Users can view own whatsapp logs" on public.whatsapp_logs;
create policy "Users can view own whatsapp logs" on public.whatsapp_logs for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Service role full access to whatsapp_logs" on public.whatsapp_logs;
create policy "Service role full access to whatsapp_logs" on public.whatsapp_logs for all to service_role using (true) with check (true);

drop policy if exists "Service role full access to spending state" on public.system_spending_state;
create policy "Service role full access to spending state" on public.system_spending_state for all to service_role using (true) with check (true);

drop policy if exists "Users can view and update own preferences" on public.user_communication_preferences;
create policy "Users can view and update own preferences" on public.user_communication_preferences for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Service role full access to user_communication_preferences" on public.user_communication_preferences;
create policy "Service role full access to user_communication_preferences" on public.user_communication_preferences for all to service_role using (true) with check (true);

drop policy if exists "Users can view own feedback submissions" on public.feedback_submissions;
create policy "Users can view own feedback submissions" on public.feedback_submissions for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users can insert feedback submissions" on public.feedback_submissions;
create policy "Users can insert feedback submissions" on public.feedback_submissions for insert to authenticated with check (auth.uid() = user_id or auth.uid() is null);
drop policy if exists "Service role full access to feedback_submissions" on public.feedback_submissions;
create policy "Service role full access to feedback_submissions" on public.feedback_submissions for all to service_role using (true) with check (true);

-- Ensure existing wa_contacts and wa_messages have fast phone/time indexes
create index if not exists idx_wa_contacts_phone on public.wa_contacts(phone);
create index if not exists idx_wa_messages_phone_created on public.wa_messages(phone, created_at desc);
