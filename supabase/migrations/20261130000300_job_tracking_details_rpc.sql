-- M5-C08: persist notes and planned next actions without direct table writes.
create or replace function public.update_job_application_details(
  p_application_id uuid,
  p_notes text default null,
  p_next_action text default null,
  p_next_action_date date default null,
  p_update_notes boolean default false,
  p_update_next_action boolean default false,
  p_update_next_action_date boolean default false
) returns public.job_applications
language plpgsql security definer set search_path = '' as $$
declare
  v_user_id text := auth.jwt() ->> 'sub';
  v_record public.job_applications;
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if not (p_update_notes or p_update_next_action or p_update_next_action_date) then
    raise exception 'No application details supplied';
  end if;
  if p_update_notes and char_length(coalesce(p_notes, '')) > 10000 then
    raise exception 'Notes exceed the allowed length';
  end if;
  if p_update_next_action and char_length(coalesce(p_next_action, '')) > 500 then
    raise exception 'Next action exceeds the allowed length';
  end if;
  select * into v_record from public.job_applications
    where id = p_application_id and user_id = v_user_id for update;
  if not found then raise exception 'Application not found'; end if;
  update public.job_applications set
    notes = case when p_update_notes then coalesce(p_notes, '') else notes end,
    next_action = case when p_update_next_action then nullif(trim(coalesce(p_next_action, '')), '') else next_action end,
    next_action_date = case when p_update_next_action_date then p_next_action_date else next_action_date end,
    updated_at = now()
    where id = p_application_id and user_id = v_user_id
    returning * into v_record;
  return v_record;
end;
$$;

revoke all on function public.update_job_application_details(uuid,text,text,date,boolean,boolean,boolean)
  from public, anon;
grant execute on function public.update_job_application_details(uuid,text,text,date,boolean,boolean,boolean)
  to authenticated;
