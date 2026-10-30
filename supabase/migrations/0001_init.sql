-- DYFI Travel Club: Phase 1 schema, access rules, setup lock, storage
create extension if not exists pgcrypto;

-- ---------- Enums ----------
create type trip_status as enum ('draft', 'published', 'closed', 'archived');
create type booking_status as enum ('confirmed', 'paid', 'cancelled');
create type cancel_reason as enum ('unpaid', 'member_cancelled');
create type booking_source as enum ('online', 'secretary');
create type gender_type as enum ('male', 'female', 'other');

-- ---------- Settings (single row) ----------
create table public.settings (
  id int primary key default 1 check (id = 1),
  setup_complete boolean not null default false,
  admin_user_id uuid references auth.users (id) on delete set null,
  infant_max_age int not null default 6,
  upper_age_limit int not null default 65,
  max_infants_per_adult int not null default 1,
  whatsapp_number text,
  contact_details text,
  updated_at timestamptz not null default now()
);
insert into public.settings (id) values (1) on conflict do nothing;

-- ---------- Trips ----------
create table public.trips (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  destination text not null,
  start_date date,
  end_date date,
  itinerary text,
  inclusions text,
  exclusions text,
  boarding_point text,
  boarding_time text,
  rules text,
  price_per_seat numeric(10, 2) not null check (price_per_seat >= 0),
  capacity int not null check (capacity > 0),
  whatsapp_group_link text,
  cover_image_path text,
  status trip_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.trip_photos (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  storage_path text not null,
  sort_order int not null default 0
);
create index on public.trip_photos (trip_id, sort_order);

-- ---------- Bookings ----------
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete restrict,
  reference text not null unique,
  booker_name text not null,
  place text not null,
  age int not null check (age between 0 and 120),
  gender gender_type not null,
  phone text not null check (phone ~ '^[0-9]{10}$'),
  status booking_status not null default 'confirmed',
  cancel_reason cancel_reason,
  seats_used int not null default 0 check (seats_used >= 0),
  infant_count int not null default 0 check (infant_count >= 0),
  headcount int not null default 1 check (headcount >= 1),
  amount_due numeric(10, 2) not null default 0,
  paid_amount numeric(10, 2),
  paid_date date,
  receipt_number text,
  source booking_source not null default 'online',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (cancel_reason is null or status = 'cancelled')
);
create index on public.bookings (trip_id, status);

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  name text not null,
  age int not null check (age between 0 and 120),
  needs_seat boolean not null,
  is_main boolean not null default false,
  sort_order int not null default 0
);
create index on public.participants (booking_id, sort_order);

-- ---------- updated_at ----------
create function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger trg_trips_updated before update on public.trips
  for each row execute function public.touch_updated_at();
create trigger trg_bookings_updated before update on public.bookings
  for each row execute function public.touch_updated_at();
create trigger trg_settings_updated before update on public.settings
  for each row execute function public.touch_updated_at();

-- ---------- Admin helpers ----------
create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.settings
    where id = 1 and setup_complete and admin_user_id = auth.uid()
  );
$$;

create function public.is_setup_complete() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select setup_complete from public.settings where id = 1), false);
$$;

-- Atomic one-time lock. Only the server (service role) may call it.
create function public.claim_setup(p_user uuid) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update public.settings
     set setup_complete = true, admin_user_id = p_user
   where id = 1 and setup_complete = false;
  return found;
end $$;

revoke all on function public.claim_setup(uuid) from public, anon, authenticated;
grant execute on function public.claim_setup(uuid) to service_role;

-- Only non-sensitive settings are public
create function public.get_public_settings()
returns table (
  whatsapp_number text,
  infant_max_age int,
  upper_age_limit int,
  max_infants_per_adult int
)
language sql stable security definer set search_path = public as $$
  select whatsapp_number, infant_max_age, upper_age_limit, max_infants_per_adult
  from public.settings where id = 1;
$$;

-- ---------- Sign-up lock in the database ----------
create function public.block_signup_after_setup() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.settings where id = 1 and setup_complete) then
    raise exception 'Sign-up is closed';
  end if;
  return new;
end $$;

create trigger block_signup before insert on auth.users
  for each row execute function public.block_signup_after_setup();

-- ---------- Live seat counts (derived, never stored) ----------
create view public.trip_seat_summary as
select
  t.id as trip_id,
  t.capacity,
  coalesce(sum(b.seats_used) filter (where b.status <> 'cancelled'), 0)::int as seats_used,
  (t.capacity - coalesce(sum(b.seats_used) filter (where b.status <> 'cancelled'), 0))::int as seats_left
from public.trips t
left join public.bookings b on b.trip_id = t.id
where t.status = 'published'
group by t.id, t.capacity;

grant select on public.trip_seat_summary to anon, authenticated;

-- ---------- Row Level Security ----------
alter table public.settings enable row level security;
alter table public.trips enable row level security;
alter table public.trip_photos enable row level security;
alter table public.bookings enable row level security;
alter table public.participants enable row level security;

create policy "settings admin only" on public.settings
  for all using (public.is_admin()) with check (public.is_admin());

create policy "trips public read published" on public.trips
  for select using (status = 'published');
create policy "trips admin all" on public.trips
  for all using (public.is_admin()) with check (public.is_admin());

create policy "photos public read published" on public.trip_photos
  for select using (
    exists (select 1 from public.trips t where t.id = trip_id and t.status = 'published')
  );
create policy "photos admin all" on public.trip_photos
  for all using (public.is_admin()) with check (public.is_admin());

-- Public can NEVER read bookings or participants. Public booking goes through
-- a security-definer function added in Phase 2.
create policy "bookings admin all" on public.bookings
  for all using (public.is_admin()) with check (public.is_admin());
create policy "participants admin all" on public.participants
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- Photo storage bucket ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('trip-photos', 'trip-photos', true, 2097152,
        array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "trip photos public read" on storage.objects
  for select using (bucket_id = 'trip-photos');
create policy "trip photos admin insert" on storage.objects
  for insert with check (bucket_id = 'trip-photos' and public.is_admin());
create policy "trip photos admin update" on storage.objects
  for update using (bucket_id = 'trip-photos' and public.is_admin());
create policy "trip photos admin delete" on storage.objects
  for delete using (bucket_id = 'trip-photos' and public.is_admin());