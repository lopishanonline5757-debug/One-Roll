create extension if not exists "pgcrypto";

create table if not exists public.users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  anonymous boolean not null default true,
  display_name text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  event_id uuid primary key default gen_random_uuid(),
  event_code text not null unique,
  host_user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null,
  event_date timestamptz,
  reveal_at timestamptz,
  photo_limit_per_guest bigint not null default 10,
  allow_download boolean not null default false,
  allow_guest_view boolean not null default true,
  cover_image_path text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'active' check (status in ('active', 'ended', 'deleted')),
  plan_type text not null default 'free' check (plan_type in ('free', 'standard', 'premium', 'unlimited')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'pending', 'paid', 'failed', 'refunded')),
  payment_provider text not null default 'none' check (payment_provider in ('none', 'google_play_billing', 'payhere', 'razorpay')),
  paid_at timestamptz,
  amount bigint not null default 0,
  currency text not null default 'LKR',
  guest_limit bigint not null default 10,
  download_enabled boolean not null default false,
  reveal_now_enabled boolean not null default false,
  expires_at timestamptz
);

create table if not exists public.event_guests (
  event_id uuid not null references public.events(event_id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null default 'Guest',
  joined_at timestamptz not null default now(),
  shots_used bigint not null default 0,
  primary key (event_id, user_id)
);

create table if not exists public.event_photos (
  photo_id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(event_id) on delete cascade,
  uploader_user_id uuid not null references auth.users(id) on delete cascade,
  uploader_name text not null default '',
  storage_path text not null,
  created_at timestamptz not null default now(),
  width bigint not null default 0,
  height bigint not null default 0,
  deleted boolean not null default false
);

create table if not exists public.payments (
  payment_id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(event_id) on delete cascade,
  host_user_id uuid not null references auth.users(id) on delete cascade,
  plan_type text not null,
  payment_status text not null,
  payment_provider text not null,
  amount bigint not null default 0,
  currency text not null default 'LKR',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz,
  provider_reference text not null default ''
);

create index if not exists events_host_user_id_idx on public.events(host_user_id);
create index if not exists events_event_code_idx on public.events(event_code);
create index if not exists event_guests_user_id_idx on public.event_guests(user_id);
create index if not exists event_photos_event_id_idx on public.event_photos(event_id);

alter table public.users enable row level security;
alter table public.events enable row level security;
alter table public.event_guests enable row level security;
alter table public.event_photos enable row level security;
alter table public.payments enable row level security;

create policy "users self read" on public.users for select using (auth.uid() = user_id);
create policy "users self insert" on public.users for insert with check (auth.uid() = user_id);
create policy "users self update" on public.users for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "events host create" on public.events for insert with check (auth.uid() = host_user_id);
create policy "events host or joined read" on public.events for select using (
  status <> 'deleted' and (
    auth.uid() = host_user_id or
    exists (
      select 1 from public.event_guests g
      where g.event_id = events.event_id and g.user_id = auth.uid()
    )
  )
);
create policy "events active invite lookup" on public.events for select using (
  status = 'active' and auth.role() = 'authenticated'
);
create policy "events host update protected fields" on public.events for update using (auth.uid() = host_user_id) with check (
  auth.uid() = host_user_id
);

create policy "guests joined read" on public.event_guests for select using (
  exists (
    select 1 from public.events e
    where e.event_id = event_guests.event_id
      and e.status <> 'deleted'
      and (e.host_user_id = auth.uid() or event_guests.user_id = auth.uid())
  )
);
create policy "guests self join" on public.event_guests for insert with check (auth.uid() = user_id);
create policy "guests self shots update" on public.event_guests for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "photos joined read" on public.event_photos for select using (
  exists (
    select 1 from public.events e
    where e.event_id = event_photos.event_id
      and e.status <> 'deleted'
      and (
        e.host_user_id = auth.uid() or
        exists (
          select 1 from public.event_guests g
          where g.event_id = event_photos.event_id and g.user_id = auth.uid()
        )
      )
  )
);
create policy "photos joined insert" on public.event_photos for insert with check (
  auth.uid() = uploader_user_id and
  exists (
    select 1 from public.event_guests g
    where g.event_id = event_photos.event_id and g.user_id = auth.uid()
  )
);
create policy "photos host or owner soft delete" on public.event_photos for update using (
  auth.uid() = uploader_user_id or
  exists (
    select 1 from public.events e
    where e.event_id = event_photos.event_id and e.host_user_id = auth.uid()
  )
);

create policy "payments host read" on public.payments for select using (auth.uid() = host_user_id);
create policy "payments host create pending" on public.payments for insert with check (
  auth.uid() = host_user_id and payment_status in ('pending', 'unpaid')
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('event-photos', 'event-photos', true, 8388608, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "event photos authenticated upload" on storage.objects for insert with check (
  bucket_id = 'event-photos'
  and auth.role() = 'authenticated'
  and (storage.foldername(name))[1] = 'events'
);

create policy "event photos authenticated read" on storage.objects for select using (
  bucket_id = 'event-photos'
  and auth.role() = 'authenticated'
);

-- ── Comments ────────────────────────────────────────────────────────

create table if not exists public.photo_comments (
  comment_id uuid primary key default gen_random_uuid(),
  photo_id uuid not null references public.event_photos(photo_id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null default '',
  text text not null,
  created_at timestamptz not null default now()
);

create index if not exists photo_comments_photo_id_idx on public.photo_comments(photo_id);

alter table public.photo_comments enable row level security;

create policy "comments event members read" on public.photo_comments for select using (
  exists (
    select 1 from public.event_photos p
    join public.events e on e.event_id = p.event_id
    where p.photo_id = photo_comments.photo_id
      and e.status <> 'deleted'
      and (e.host_user_id = auth.uid()
        or exists (select 1 from public.event_guests g where g.event_id = p.event_id and g.user_id = auth.uid()))
  )
);

create policy "comments event members insert" on public.photo_comments for insert with check (
  auth.uid() = user_id and
  exists (
    select 1 from public.event_photos p
    join public.event_guests g on g.event_id = p.event_id and g.user_id = auth.uid()
    where p.photo_id = photo_comments.photo_id
  )
);

-- ── Likes ────────────────────────────────────────────────────────────

create table if not exists public.photo_likes (
  photo_id uuid not null references public.event_photos(photo_id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (photo_id, user_id)
);

create index if not exists photo_likes_photo_id_idx on public.photo_likes(photo_id);

alter table public.photo_likes enable row level security;

create policy "likes event members read" on public.photo_likes for select using (
  exists (
    select 1 from public.event_photos p
    join public.events e on e.event_id = p.event_id
    where p.photo_id = photo_likes.photo_id
      and e.status <> 'deleted'
      and (e.host_user_id = auth.uid()
        or exists (select 1 from public.event_guests g where g.event_id = p.event_id and g.user_id = auth.uid()))
  )
);

create policy "likes self toggle" on public.photo_likes for insert with check (auth.uid() = user_id);

create policy "likes self delete" on public.photo_likes for delete using (auth.uid() = user_id);

-- ── Grants for Data API ────────────────────────────────────────────

grant select, insert on public.photo_comments to authenticated;
grant select, insert, delete on public.photo_likes to authenticated;

grant select, insert, update on public.users to authenticated;
grant select, insert, update on public.events to authenticated;
grant select, insert, update on public.event_guests to authenticated;
grant select, insert, update on public.event_photos to authenticated;
grant select, insert, update on public.payments to authenticated;
