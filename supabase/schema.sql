-- ROMAYA AI — Supabase schema
-- Run this once in the Supabase SQL editor for a fresh project.

-- 1. Generations table -------------------------------------------------

create table if not exists public.generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  prompt text not null,
  image_url text not null,
  provider text not null,
  model text not null,
  aspect_ratio text not null default '1:1',
  created_at timestamptz not null default now()
);

create index if not exists generations_user_id_created_at_idx
  on public.generations (user_id, created_at desc);

alter table public.generations enable row level security;

-- A user can only ever see their own generations.
create policy "Users can view their own generations"
  on public.generations for select
  using (auth.uid() = user_id);

-- A user can only insert rows for themselves (user_id must match the session).
create policy "Users can insert their own generations"
  on public.generations for insert
  with check (auth.uid() = user_id);

-- A user can only delete their own generations.
create policy "Users can delete their own generations"
  on public.generations for delete
  using (auth.uid() = user_id);

-- 2. Storage bucket for generated images --------------------------------

insert into storage.buckets (id, name, public)
values ('generations', 'generations', true)
on conflict (id) do nothing;

-- Anyone can view images (bucket is public — needed for <img> rendering
-- and simple sharing of a generated result).
create policy "Public read access to generated images"
  on storage.objects for select
  using (bucket_id = 'generations');

-- Only the owning user can upload into their own folder (path prefix = their user id).
create policy "Users can upload to their own folder"
  on storage.objects for insert
  with check (
    bucket_id = 'generations'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Only the owning user can delete their own images.
create policy "Users can delete their own images"
  on storage.objects for delete
  using (
    bucket_id = 'generations'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
