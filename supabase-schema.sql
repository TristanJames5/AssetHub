-- ============================================================
-- AssetHub — Supabase SQL Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── Profiles ─────────────────────────────────────────────────────────────
create table if not exists profiles (
  id          uuid references auth.users(id) on delete cascade primary key,
  username    text unique not null,
  email       text,
  avatar_url  text,
  bio         text,
  created_at  timestamptz default now()
);

alter table profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on profiles for select using (true);

create policy "Users can insert their own profile"
  on profiles for insert with check (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

-- ─── Assets ───────────────────────────────────────────────────────────────
create table if not exists assets (
  id            uuid default uuid_generate_v4() primary key,
  title         text not null,
  description   text,
  file_url      text,
  thumbnail_url text,
  price         numeric(10,2) default 0,
  category      text not null default 'files',
  tags          text[] default '{}',
  user_id       uuid references profiles(id) on delete cascade not null,
  created_at    timestamptz default now()
);

alter table assets enable row level security;

create policy "Assets are viewable by everyone"
  on assets for select using (true);

create policy "Authenticated users can insert assets"
  on assets for insert with check (auth.uid() = user_id);

create policy "Users can delete own assets"
  on assets for delete using (auth.uid() = user_id);

create policy "Users can update own assets"
  on assets for update using (auth.uid() = user_id);

-- ─── Purchases ────────────────────────────────────────────────────────────
create table if not exists purchases (
  id            uuid default uuid_generate_v4() primary key,
  user_id       uuid references profiles(id) on delete cascade not null,
  asset_id      uuid references assets(id) on delete cascade not null,
  purchase_date timestamptz default now(),
  unique(user_id, asset_id)
);

alter table purchases enable row level security;

create policy "Users can view own purchases"
  on purchases for select using (auth.uid() = user_id);

create policy "Users can insert purchases"
  on purchases for insert with check (auth.uid() = user_id);

-- ─── Trades ───────────────────────────────────────────────────────────────
create table if not exists trades (
  id                  uuid default uuid_generate_v4() primary key,
  sender_id           uuid references profiles(id) on delete cascade not null,
  receiver_id         uuid references profiles(id) on delete cascade not null,
  offered_asset_id    uuid references assets(id) on delete cascade not null,
  requested_asset_id  uuid references assets(id) on delete cascade not null,
  status              text not null default 'pending',  -- pending | accepted | declined
  created_at          timestamptz default now(),
  check (status in ('pending', 'accepted', 'declined'))
);

alter table trades enable row level security;

create policy "Trade participants can view their trades"
  on trades for select using (auth.uid() = sender_id or auth.uid() = receiver_id);

create policy "Authenticated users can create trades"
  on trades for insert with check (auth.uid() = sender_id);

create policy "Receiver can update trade status"
  on trades for update using (auth.uid() = receiver_id or auth.uid() = sender_id);

-- ─── Reviews ──────────────────────────────────────────────────────────────
create table if not exists reviews (
  id          uuid default uuid_generate_v4() primary key,
  user_id     uuid references profiles(id) on delete cascade not null,
  asset_id    uuid references assets(id) on delete cascade not null,
  rating      integer not null check (rating between 1 and 5),
  comment     text,
  created_at  timestamptz default now(),
  unique(user_id, asset_id)
);

alter table reviews enable row level security;

create policy "Reviews are viewable by everyone"
  on reviews for select using (true);

create policy "Users can insert reviews"
  on reviews for insert with check (auth.uid() = user_id);

create policy "Users can update own reviews"
  on reviews for update using (auth.uid() = user_id);

-- ─── Wishlists ────────────────────────────────────────────────────────────
create table if not exists wishlists (
  id          uuid default uuid_generate_v4() primary key,
  user_id     uuid references profiles(id) on delete cascade not null,
  asset_id    uuid references assets(id) on delete cascade not null,
  created_at  timestamptz default now(),
  unique(user_id, asset_id)
);

alter table wishlists enable row level security;

create policy "Users can view own wishlist"
  on wishlists for select using (auth.uid() = user_id);

create policy "Users can manage own wishlist"
  on wishlists for insert with check (auth.uid() = user_id);

create policy "Users can delete from wishlist"
  on wishlists for delete using (auth.uid() = user_id);

-- ─── Cart Items ───────────────────────────────────────────────────────────
create table if not exists cart_items (
  id          uuid default uuid_generate_v4() primary key,
  user_id     uuid references profiles(id) on delete cascade not null,
  asset_id    uuid references assets(id) on delete cascade not null,
  added_at    timestamptz default now(),
  unique(user_id, asset_id)
);

alter table cart_items enable row level security;

create policy "Users can view own cart"
  on cart_items for select using (auth.uid() = user_id);

create policy "Users can manage own cart"
  on cart_items for insert with check (auth.uid() = user_id);

create policy "Users can delete from cart"
  on cart_items for delete using (auth.uid() = user_id);

-- ─── Storage Buckets ──────────────────────────────────────────────────────
-- Run these in the Supabase dashboard under Storage:
-- 1. Create bucket: "assets"     (public: true)
-- 2. Create bucket: "thumbnails" (public: true)

-- Or via SQL:
insert into storage.buckets (id, name, public) values ('assets', 'assets', true) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('thumbnails', 'thumbnails', true) on conflict do nothing;

-- Storage policies for assets bucket
create policy "Anyone can view assets"
  on storage.objects for select
  using (bucket_id = 'assets');

create policy "Authenticated users can upload assets"
  on storage.objects for insert
  with check (bucket_id = 'assets' and auth.role() = 'authenticated');

create policy "Users can delete own asset files"
  on storage.objects for delete
  using (bucket_id = 'assets' and auth.uid()::text = (storage.foldername(name))[1]);

-- Storage policies for thumbnails bucket
create policy "Anyone can view thumbnails"
  on storage.objects for select
  using (bucket_id = 'thumbnails');

create policy "Authenticated users can upload thumbnails"
  on storage.objects for insert
  with check (bucket_id = 'thumbnails' and auth.role() = 'authenticated');

-- ─── Triggers ─────────────────────────────────────────────────────────────
-- Auto-create profile on new user signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, email, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    new.email,
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();
