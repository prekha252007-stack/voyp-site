-- Voices of Young Policymakers — database setup
-- Supabase → SQL Editor → New query → paste all of this → Run (once).

create extension if not exists pgcrypto;

create table if not exists writers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  name text not null,
  slug text unique not null,
  age int,
  city text,
  bio text,
  created_at timestamptz default now()
);

create table if not exists pieces (
  id uuid primary key default gen_random_uuid(),
  writer_id uuid not null references writers(id) on delete cascade,
  title text not null,
  dek text,
  section text not null,
  content text not null,
  images text[] not null default '{}',
  image_credit text,
  status text not null default 'pending'
    check (status in ('pending','changes','accepted','declined','published')),
  slug text unique,
  is_lead boolean not null default false,
  token text not null,
  created_at timestamptz not null default now(),
  published_at timestamptz
);
create index if not exists pieces_status_pub on pieces (status, published_at desc);

create table if not exists messages (
  id bigserial primary key,
  piece_id uuid not null references pieces(id) on delete cascade,
  sender text not null check (sender in ('writer','editor','system')),
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists subscribers (
  email text primary key,
  created_at timestamptz not null default now()
);

-- Lock every table: only the website's server (service role key) can read/write.
alter table writers enable row level security;
alter table pieces enable row level security;
alter table messages enable row level security;
alter table subscribers enable row level security;

-- Public image bucket: 2 MB per file, pictures only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('images', 'images', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- Team: editors who can sign in to the dashboard (the owner is set by OWNER_EMAIL / EDITOR_EMAIL).
create table if not exists editors (
  email text primary key,
  name text,
  created_at timestamptz not null default now()
);
alter table editors enable row level security;

-- Profiles: photos and short bios for writers and editors.
alter table writers add column if not exists photo_url text;
alter table editors add column if not exists title text;
alter table editors add column if not exists bio text;
alter table editors add column if not exists photo_url text;
alter table editors add column if not exists show_public boolean not null default true;
