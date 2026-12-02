-- Dashboard visibility is separate from the immutable historical receipt.
create table public.account_order_hides (
  user_id uuid not null references auth.users(id) on delete cascade,
  order_reference text not null,
  hidden_at timestamptz not null default now(),
  primary key (user_id, order_reference)
);
alter table public.account_order_hides enable row level security;
revoke all on public.account_order_hides from public, anon, authenticated;
grant select, insert on public.account_order_hides to service_role;
