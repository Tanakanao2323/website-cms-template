-- News CMS feature — run this once in the Supabase SQL Editor for each
-- project this template is deployed to (Dashboard > SQL Editor > New query).

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  body text not null default '',
  thumbnail_url text,
  published_at timestamptz,
  is_published boolean not null default false,
  is_pinned boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists news_is_published_published_at_idx
  on public.news (is_published, is_pinned desc, published_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists news_set_updated_at on public.news;
create trigger news_set_updated_at
  before update on public.news
  for each row
  execute function public.set_updated_at();

alter table public.news enable row level security;

-- NOTE: Auth is not wired up yet (see src/app/core/supabase). Admin screens
-- currently write with the same publishable key the public site reads with,
-- so these policies are intentionally open. Once Auth lands, replace the
-- insert/update/delete policies with `using (auth.role() = 'authenticated')`
-- (or a dedicated admin role/claim) and keep select scoped as below.
drop policy if exists news_select_all_temp on public.news;
create policy news_select_all_temp on public.news for select using (true);

drop policy if exists news_insert_all_temp on public.news;
create policy news_insert_all_temp on public.news for insert with check (true);

drop policy if exists news_update_all_temp on public.news;
create policy news_update_all_temp on public.news for update using (true) with check (true);

drop policy if exists news_delete_all_temp on public.news;
create policy news_delete_all_temp on public.news for delete using (true);
