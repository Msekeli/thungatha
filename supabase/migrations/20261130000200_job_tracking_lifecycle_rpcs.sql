-- M5-C02: authenticated RPCs keep record creation, history and lifecycle atomic.
create or replace function public.create_job_application(
  p_company text, p_job_title text, p_application_date date,
  p_source_kind text, p_source_label text, p_source_url text,
  p_discovery_job_id uuid, p_cv_version_id uuid, p_cv_version_number bigint,
  p_submitted_materials jsonb, p_status text, p_notes text,
  p_job_description_snapshot text, p_requisition_reference text default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_user_id text := auth.jwt() ->> 'sub';
  v_id uuid;
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if p_status is null or p_status not in ('Draft', 'Submitted') then
    raise exception 'New applications must start as Draft or Submitted';
  end if;
  insert into public.job_applications (
    user_id, company, job_title, application_date, source_kind, source_label,
    source_url, discovery_job_id, cv_version_id, cv_version_number,
    submitted_materials, status, notes, job_description_snapshot,
    requisition_reference
  ) values (
    v_user_id, trim(p_company), trim(p_job_title), p_application_date,
    p_source_kind, trim(p_source_label), p_source_url, p_discovery_job_id,
    p_cv_version_id, p_cv_version_number, coalesce(p_submitted_materials, '{}'::jsonb),
    p_status, coalesce(p_notes, ''), coalesce(p_job_description_snapshot, ''),
    p_requisition_reference
  ) returning id into v_id;
  insert into public.job_application_status_history (
    application_id, user_id, from_status, to_status, event_type
  ) values (v_id, v_user_id, null, p_status, 'initial');
  return v_id;
end;
$$;

create or replace function public.change_job_application_status(
  p_application_id uuid, p_to_status text,
  p_event_type text default 'transition', p_reason text default null
) returns public.job_applications language plpgsql
security definer set search_path = '' as $$
declare
  v_user_id text := auth.jwt() ->> 'sub';
  v_record public.job_applications;
  v_allowed boolean := false;
  v_from_status text;
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  select * into v_record from public.job_applications
    where id = p_application_id and user_id = v_user_id for update;
  if not found then raise exception 'Application not found'; end if;
  if p_to_status is null or p_to_status not in ('Draft', 'Submitted', 'Under review', 'Interview',
    'Offer', 'Accepted', 'Rejected', 'Withdrawn') then
    raise exception 'Unknown application status';
  end if;
  v_from_status := v_record.status;
  if p_event_type = 'correction' then
    if char_length(trim(coalesce(p_reason, ''))) = 0 then
      raise exception 'A correction reason is required';
    end if;
    if char_length(trim(p_reason)) > 1000 then
      raise exception 'Correction reason exceeds the allowed length';
    end if;
    if v_record.status = p_to_status then raise exception 'Status is unchanged'; end if;
  elsif p_event_type = 'transition' then
    v_allowed := case v_record.status
      when 'Draft' then p_to_status = 'Submitted'
      when 'Submitted' then p_to_status in ('Under review','Interview','Offer','Rejected','Withdrawn')
      when 'Under review' then p_to_status in ('Interview','Offer','Rejected','Withdrawn')
      when 'Interview' then p_to_status in ('Offer','Rejected','Withdrawn')
      when 'Offer' then p_to_status in ('Accepted','Rejected','Withdrawn')
      else false end;
    if not v_allowed then raise exception 'Invalid application status transition'; end if;
  else
    raise exception 'Unsupported status event';
  end if;
  update public.job_applications set status = p_to_status,
    job_description_snapshot = case when p_to_status in ('Rejected','Withdrawn')
      then '' else job_description_snapshot end,
    updated_at = now()
    where id = p_application_id and user_id = v_user_id
    returning * into v_record;
  insert into public.job_application_status_history (
    application_id, user_id, from_status, to_status, event_type, reason
  ) values (p_application_id, v_user_id, v_from_status, p_to_status,
    p_event_type, case when p_event_type = 'correction' then trim(p_reason) else null end);
  return v_record;
end;
$$;

revoke all on function public.create_job_application(
  text,text,date,text,text,text,uuid,uuid,bigint,jsonb,text,text,text,text
) from public, anon;
revoke all on function public.change_job_application_status(uuid,text,text,text)
  from public, anon;
grant execute on function public.create_job_application(
  text,text,date,text,text,text,uuid,uuid,bigint,jsonb,text,text,text,text
) to authenticated;
grant execute on function public.change_job_application_status(uuid,text,text,text)
  to authenticated;
