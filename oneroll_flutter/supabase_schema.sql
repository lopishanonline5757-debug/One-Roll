-- ============================================================
-- OneRoll Supabase Schema + RLS Policies
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLES
-- ============================================================

CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  owner_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  event_date TIMESTAMPTZ NOT NULL,
  reveal_at TIMESTAMPTZ,
  is_public BOOLEAN NOT NULL DEFAULT false,
  plan TEXT NOT NULL DEFAULT 'free',
  max_guests INT NOT NULL DEFAULT 10,
  max_photos_per_guest INT NOT NULL DEFAULT 10,
  cover_image_url TEXT,
  invite_code TEXT UNIQUE,
  photo_count INT NOT NULL DEFAULT 0,
  member_count INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (event_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.albums (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  cover_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  original_url TEXT NOT NULL,
  compressed_url TEXT,
  thumbnail_url TEXT,
  caption TEXT,
  width INT DEFAULT 0,
  height INT DEFAULT 0,
  like_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.videos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  video_url TEXT NOT NULL,
  thumbnail_url TEXT,
  caption TEXT,
  duration_seconds INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  photo_id UUID NOT NULL REFERENCES public.photos(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  photo_id UUID NOT NULL REFERENCES public.photos(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (photo_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  event_id UUID REFERENCES public.events(id) ON DELETE SET NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_events_owner ON public.events(owner_id);
CREATE INDEX idx_events_invite_code ON public.events(invite_code);
CREATE INDEX idx_members_event ON public.members(event_id);
CREATE INDEX idx_members_user ON public.members(user_id);
CREATE INDEX idx_photos_event ON public.photos(event_id);
CREATE INDEX idx_photos_user ON public.photos(user_id);
CREATE INDEX idx_videos_event ON public.videos(event_id);
CREATE INDEX idx_comments_photo ON public.comments(photo_id);
CREATE INDEX idx_likes_photo ON public.likes(photo_id);
CREATE INDEX idx_notifications_user ON public.notifications(user_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.albums ENABLE ROW LEVEL SECURITY;

-- Users: read own, update own
CREATE POLICY "users_select_own" ON public.users
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "users_insert_own" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "users_update_own" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Events: members can read, owners can modify
CREATE POLICY "events_select_members" ON public.events
  FOR SELECT USING (
    is_public = true
    OR EXISTS (SELECT 1 FROM public.members m WHERE m.event_id = events.id AND m.user_id = auth.uid())
  );
CREATE POLICY "events_insert_auth" ON public.events
  FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "events_update_owner" ON public.events
  FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "events_delete_owner" ON public.events
  FOR DELETE USING (auth.uid() = owner_id);

-- Members: event members can read, admins can manage
CREATE POLICY "members_select" ON public.members
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.members m2 WHERE m2.event_id = members.event_id AND m2.user_id = auth.uid())
  );
CREATE POLICY "members_insert" ON public.members
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_id AND (e.owner_id = auth.uid() OR EXISTS (SELECT 1 FROM public.members m WHERE m.event_id = event_id AND m.user_id = auth.uid() AND m.role IN ('owner', 'admin'))))
  );
CREATE POLICY "members_update_admin" ON public.members
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_id AND (e.owner_id = auth.uid() OR EXISTS (SELECT 1 FROM public.members m WHERE m.event_id = event_id AND m.user_id = auth.uid() AND m.role IN ('owner', 'admin'))))
  );
CREATE POLICY "members_delete_admin" ON public.members
  FOR DELETE USING (
    auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_id AND (e.owner_id = auth.uid() OR EXISTS (SELECT 1 FROM public.members m WHERE m.event_id = event_id AND m.user_id = auth.uid() AND m.role IN ('owner', 'admin'))))
  );

-- Photos: event members can read, members can insert own
CREATE POLICY "photos_select_members" ON public.photos
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.members m WHERE m.event_id = photos.event_id AND m.user_id = auth.uid())
  );
CREATE POLICY "photos_insert_member" ON public.photos
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (SELECT 1 FROM public.members m WHERE m.event_id = event_id AND m.user_id = auth.uid())
  );
CREATE POLICY "photos_delete_own_or_admin" ON public.photos
  FOR DELETE USING (
    auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_id AND e.owner_id = auth.uid())
  );

-- Videos: same as photos
CREATE POLICY "videos_select_members" ON public.videos
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.members m WHERE m.event_id = videos.event_id AND m.user_id = auth.uid())
  );
CREATE POLICY "videos_insert_member" ON public.videos
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (SELECT 1 FROM public.members m WHERE m.event_id = event_id AND m.user_id = auth.uid())
  );

-- Comments: event members can read/write
CREATE POLICY "comments_select" ON public.comments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.photos p JOIN public.members m ON m.event_id = p.event_id WHERE p.id = comments.photo_id AND m.user_id = auth.uid())
  );
CREATE POLICY "comments_insert" ON public.comments
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (SELECT 1 FROM public.photos p JOIN public.members m ON m.event_id = p.event_id WHERE p.id = photo_id AND m.user_id = auth.uid())
  );

-- Likes: event members can read, members can toggle
CREATE POLICY "likes_select" ON public.likes
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.photos p JOIN public.members m ON m.event_id = p.event_id WHERE p.id = likes.photo_id AND m.user_id = auth.uid())
  );
CREATE POLICY "likes_insert" ON public.likes
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "likes_delete_own" ON public.likes
  FOR DELETE USING (auth.uid() = user_id);

-- Notifications: user can read/update own
CREATE POLICY "notifications_select_own" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "notifications_update_own" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id);

-- Albums: event members can read
CREATE POLICY "albums_select_members" ON public.albums
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.members m WHERE m.event_id = albums.event_id AND m.user_id = auth.uid())
  );

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('originals', 'originals', true),
  ('compressed', 'compressed', true),
  ('thumbnails', 'thumbnails', true),
  ('videos', 'videos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: authenticated users can upload
CREATE POLICY "storage_upload_auth" ON storage.objects
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "storage_read_public" ON storage.objects
  FOR SELECT USING (bucket_id IN ('originals', 'compressed', 'thumbnails', 'videos'));
CREATE POLICY "storage_delete_own" ON storage.objects
  FOR DELETE USING (auth.uid()::text = (storage.foldername(name))[2]);

-- ============================================================
-- TRIGGERS
-- ============================================================

-- Auto-create user on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, display_name, avatar_url, created_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url',
    now()
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-increment photo count
CREATE OR REPLACE FUNCTION increment_photo_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.events SET photo_count = photo_count + 1 WHERE id = NEW.event_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_photo_inserted
  AFTER INSERT ON public.photos
  FOR EACH ROW EXECUTE FUNCTION increment_photo_count();

-- Auto-increment member count
CREATE OR REPLACE FUNCTION increment_member_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.events SET member_count = member_count + 1 WHERE id = NEW.event_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_member_joined
  AFTER INSERT ON public.members
  FOR EACH ROW EXECUTE FUNCTION increment_member_count();

-- Auto-generate invite code
CREATE OR REPLACE FUNCTION generate_invite_code()
RETURNS TRIGGER AS $$
BEGIN
  NEW.invite_code := upper(substr(md5(random()::text), 1, 8));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER before_event_insert
  BEFORE INSERT ON public.events
  FOR EACH ROW EXECUTE FUNCTION generate_invite_code();

-- Auto-add owner as member
CREATE OR REPLACE FUNCTION add_owner_as_member()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.members (event_id, user_id, role)
  VALUES (NEW.id, NEW.owner_id, 'owner');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER after_event_created
  AFTER INSERT ON public.events
  FOR EACH ROW EXECUTE FUNCTION add_owner_as_member();
