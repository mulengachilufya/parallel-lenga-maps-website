create table public.commercial_pipeline_entries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('growth', 'deal', 'supply', 'adoption')),
  name text not null check (char_length(btrim(name)) between 1 and 160),
  status text not null check (status in ('Planned', 'In progress', 'Review', 'Complete', 'Paused', 'Archived')),
  next_step text not null default '',
  details jsonb not null check (jsonb_typeof(details) = 'object'),
  revision integer not null default 1 check (revision > 0),
  updated_at timestamptz not null default now()
);

create index commercial_pipeline_entries_kind_updated_idx
  on public.commercial_pipeline_entries (kind, updated_at desc, id);

alter table public.commercial_pipeline_entries enable row level security;
revoke all on public.commercial_pipeline_entries from public, anon, authenticated, service_role;
grant select, insert, update on public.commercial_pipeline_entries to service_role;

insert into public.commercial_pipeline_entries (kind, name, status, next_step, details, updated_at)
values
  ('growth', 'QGIS plugin announcement in LinkedIn GIS groups', 'In progress',
   'Run a QGIS workflow post with a tagged link. Record site visits, signup and dataset use, then reconcile verified Selar purchases where attribution is available.',
   '{
      "channel": "QGIS plugin",
      "source": "LinkedIn GIS groups",
      "period": "Launch and follow-up reposts",
      "evidence": "Founder observations: over 50 plugin downloads in under 72 hours after launch. Reposting the plugin announcement in GIS groups drew over 15 reposts across groups, with comments, reactions and new accounts signing up hourly. Standalone website posts drew less attention.",
      "metrics": {}
    }'::jsonb, now()),
  ('growth', 'QGIS tutorial with a worked Africa GIS example', 'Planned',
   'Pick a task GIS users already search for, then publish a reproducible walkthrough with a tracked link.',
   '{"channel":"QGIS workflow tutorial","source":"GIS searches and tutorials","period":"","evidence":"","metrics":{}}'::jsonb, now() - interval '1 second'),
  ('growth', 'University GIS practical', 'Planned',
   'Pilot one practical with a GIS instructor and track cohort visits and first dataset use.',
   '{"channel":"Course lab workflow","source":"University GIS lab","period":"","evidence":"","metrics":{}}'::jsonb, now() - interval '2 seconds');
