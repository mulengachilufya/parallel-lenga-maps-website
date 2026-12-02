create function public.limit_active_commercial_prospects()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.kind <> 'deal' or new.status not in ('Planned', 'In progress', 'Review') then
    return new;
  end if;

  if tg_op = 'UPDATE' then
    if old.kind = 'deal' and old.status in ('Planned', 'In progress', 'Review') then
      return new;
    end if;
  end if;

  -- Serialize admissions to the active queue across staff sessions.
  perform pg_catalog.pg_advisory_xact_lock(940320, 40);
  if (
    select count(*) from public.commercial_pipeline_entries
    where kind = 'deal' and status in ('Planned', 'In progress', 'Review')
  ) >= 40 then
    raise exception using errcode = 'P0040', message = 'The active prospect queue is full.';
  end if;
  return new;
end;
$$;

revoke all on function public.limit_active_commercial_prospects() from public, anon, authenticated;

create trigger limit_active_commercial_prospects
before insert or update of status, kind on public.commercial_pipeline_entries
for each row execute function public.limit_active_commercial_prospects();
