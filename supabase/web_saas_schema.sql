create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text not null default '',
  avatar_url text,
  subscription_tier text not null default 'free',
  email_verified boolean not null default false,
  storage_used bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.events add column if not exists owner_id uuid references auth.users(id) on delete cascade;
alter table public.events add column if not exists description text not null default '';
alter table public.events add column if not exists reveal_date timestamptz;
alter table public.events add column if not exists photo_limit bigint not null default 20;
alter table public.events add column if not exists is_public boolean not null default false;
alter table public.events add column if not exists album_theme text not null default 'Classic Grid';
alter table public.events add column if not exists album_layout text not null default 'grid';
alter table public.events add column if not exists album_style text not null default 'classic';
alter table public.events add column if not exists language text not null default 'en';
alter table public.events add column if not exists member_count bigint not null default 1;
alter table public.events add column if not exists photo_count bigint not null default 0;

create index if not exists events_owner_id_idx on public.events(owner_id);

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(event_id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member', 'guest')),
  display_name text not null default '',
  created_at timestamptz not null default now(),
  unique(event_id, user_id)
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(event_id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  url text not null,
  thumbnail_url text,
  filename text not null default '',
  size bigint not null default 0,
  mime_type text not null default 'image/jpeg',
  media_type text not null default 'photo' check (media_type in ('photo', 'video')),
  ai_tags text[] not null default '{}',
  ai_people text[] not null default '{}',
  ai_score numeric not null default 0,
  duplicate_group text,
  deleted boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.album_themes (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.print_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_id uuid references public.events(event_id) on delete set null,
  photo_ids uuid[] not null default '{}',
  quantity integer not null default 1,
  size text not null default '4x6',
  finish text not null default 'glossy',
  shipping_address text not null default '',
  total numeric not null default 0,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.photo_tags (
  id uuid primary key default gen_random_uuid(),
  photo_id uuid not null references public.photos(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  tag text not null,
  source text not null default 'ai',
  created_at timestamptz not null default now()
);

create table if not exists public.email_verification_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  token text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.password_reset_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  email text,
  token text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.members enable row level security;
alter table public.photos enable row level security;
alter table public.album_themes enable row level security;
alter table public.print_orders enable row level security;
alter table public.photo_tags enable row level security;
alter table public.email_verification_tokens enable row level security;
alter table public.password_reset_tokens enable row level security;

create policy "profiles self read" on public.profiles for select using (auth.uid() = id);
create policy "profiles self insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles self update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "members event read" on public.members for select using (
  user_id = auth.uid() or exists (
    select 1 from public.members m where m.event_id = members.event_id and m.user_id = auth.uid()
  )
);
create policy "members insert by event admin" on public.members for insert with check (
  user_id = auth.uid() or exists (
    select 1 from public.members m where m.event_id = members.event_id and m.user_id = auth.uid() and m.role in ('owner','admin')
  )
);
create policy "members delete by event admin" on public.members for delete using (
  user_id = auth.uid() or exists (
    select 1 from public.members m where m.event_id = members.event_id and m.user_id = auth.uid() and m.role in ('owner','admin')
  )
);

create policy "photos event members read" on public.photos for select using (
  deleted = false and exists (
    select 1 from public.members m where m.event_id = photos.event_id and m.user_id = auth.uid()
  )
);
create policy "photos event members insert" on public.photos for insert with check (
  user_id = auth.uid() and exists (
    select 1 from public.members m where m.event_id = photos.event_id and m.user_id = auth.uid()
  )
);
create policy "photos owner or admin update" on public.photos for update using (
  user_id = auth.uid() or exists (
    select 1 from public.members m where m.event_id = photos.event_id and m.user_id = auth.uid() and m.role in ('owner','admin')
  )
);

create policy "themes read" on public.album_themes for select using (auth.role() = 'authenticated');
create policy "print orders self read" on public.print_orders for select using (auth.uid() = user_id);
create policy "print orders self create" on public.print_orders for insert with check (auth.uid() = user_id);

create policy "photo tags event members read" on public.photo_tags for select using (
  exists (
    select 1 from public.photos p
    join public.members m on m.event_id = p.event_id and m.user_id = auth.uid()
    where p.id = photo_tags.photo_id
  )
);
create policy "photo tags self insert" on public.photo_tags for insert with check (auth.uid() = user_id);
create policy "photo tags self delete" on public.photo_tags for delete using (auth.uid() = user_id);

create policy "verification own read" on public.email_verification_tokens for select using (auth.uid() = user_id);
create policy "reset own read" on public.password_reset_tokens for select using (auth.uid() = user_id);

create or replace function public.increment_photo_count(event_id uuid)
returns void language plpgsql security definer as $$
begin
  update public.events
  set photo_count = coalesce(photo_count, 0) + 1,
      updated_at = now()
  where events.event_id = increment_photo_count.event_id;
end;
$$;

create or replace function public.increment_member_count(event_id uuid)
returns void language plpgsql security definer as $$
begin
  update public.events
  set member_count = coalesce(member_count, 0) + 1,
      updated_at = now()
  where events.event_id = increment_member_count.event_id;
end;
$$;

insert into public.album_themes (name, description) values
  ('Classic Grid', 'Elegant editorial grid for weddings and family events'),
  ('Cinematic Roll', 'Large film-like moments with soft reveal pacing'),
  ('Corporate Clean', 'Minimal professional album for teams and brands')
on conflict (name) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'photos',
  'photos',
  true,
  52428800,
  array['image/jpeg','image/png','image/webp','video/mp4','video/quicktime']
)
on conflict (id) do nothing;

create policy "photos bucket authenticated upload" on storage.objects for insert with check (
  bucket_id = 'photos' and auth.role() = 'authenticated'
);

create policy "photos bucket authenticated read" on storage.objects for select using (
  bucket_id = 'photos' and auth.role() = 'authenticated'
);

grant select, insert, update on public.profiles to authenticated;
grant select, insert, delete on public.members to authenticated;
grant select, insert, update, delete on public.photos to authenticated;
grant select on public.album_themes to authenticated;
grant select, insert on public.print_orders to authenticated;
grant select, insert, delete on public.photo_tags to authenticated;
grant select on public.email_verification_tokens to authenticated;
grant select on public.password_reset_tokens to authenticated;
