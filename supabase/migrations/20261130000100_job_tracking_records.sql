-- M5-C02: durable, user-owned application records and append-only status history.
create unique index cv_versions_exact_reference_idx
  on public.cv_versions(user_id, id, version_number);

create table public.job_applications (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.profiles(user_id) on delete cascade,
  company text not null check (char_length(trim(company)) between 1 and 200),
  job_title text not null check (char_length(trim(job_title)) between 1 and 200),
  requisition_reference text,
  application_date date not null,
  source_kind text not null check (source_kind in ('discovery', 'external')),
  source_label text not null,
  source_url text,
  discovery_job_id uuid references public.jobs(id) on delete set null,
  cv_version_id uuid,
  cv_version_number bigint,
  submitted_materials jsonb not null default '{}'::jsonb
    check (jsonb_typeof(submitted_materials) = 'object'),
  status text not null check (status in (
    'Draft', 'Submitted', 'Under review', 'Interview',
    'Offer', 'Accepted', 'Rejected', 'Withdrawn'
  )),
  notes text not null default '',
  job_description_snapshot text not null default '',
  next_action text,
  next_action_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint job_applications_user_id_id_unique unique (user_id, id),
  constraint job_applications_cv_reference_pair check (
    (cv_version_id is null and cv_version_number is null)
    or (cv_version_id is not null and cv_version_number is not null)
  ),
  constraint job_applications_source_reference_check check (
    (source_kind = 'discovery' and discovery_job_id is not null)
    or (source_kind = 'external' and discovery_job_id is null)
  ),
  constraint job_applications_cv_version_fk
    foreign key (user_id, cv_version_id, cv_version_number)
    references public.cv_versions(user_id, id, version_number)
);

create index job_applications_user_status_date_idx
  on public.job_applications(user_id, status, application_date desc);
create index job_applications_user_updated_idx
  on public.job_applications(user_id, updated_at desc);
create index job_applications_discovery_job_idx
  on public.job_applications(discovery_job_id)
  where discovery_job_id is not null;

create table public.job_application_status_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null
    references public.job_applications(id) on delete cascade,
  user_id text not null references public.profiles(user_id) on delete cascade,
  from_status text check (from_status in (
    'Draft', 'Submitted', 'Under review', 'Interview',
    'Offer', 'Accepted', 'Rejected', 'Withdrawn'
  )),
  to_status text not null check (to_status in (
    'Draft', 'Submitted', 'Under review', 'Interview',
    'Offer', 'Accepted', 'Rejected', 'Withdrawn'
  )),
  event_type text not null check (event_type in ('initial', 'transition', 'correction')),
  reason text,
  changed_at timestamptz not null default now(),
  constraint job_application_history_reason_check check (
    (event_type = 'correction' and char_length(trim(coalesce(reason, ''))) between 1 and 1000)
    or (event_type <> 'correction' and reason is null)
  ),
  constraint job_application_history_initial_check check (
    (event_type = 'initial' and from_status is null)
    or (event_type <> 'initial' and from_status is not null)
  ),
  constraint job_application_history_user_app_fk foreign key (user_id, application_id)
    references public.job_applications(user_id, id) on delete cascade
);

create index job_application_history_timeline_idx
  on public.job_application_status_history(application_id, changed_at desc);

alter table public.job_applications enable row level security;
alter table public.job_application_status_history enable row level security;
revoke all on public.job_applications, public.job_application_status_history
  from public, anon, authenticated;
grant select on public.job_applications, public.job_application_status_history
  to authenticated;

create policy "Users read their own applications" on public.job_applications
  for select to authenticated using ((select auth.jwt() ->> 'sub') = user_id);
create policy "Users read their own application history"
  on public.job_application_status_history for select to authenticated
  using ((select auth.jwt() ->> 'sub') = user_id);
