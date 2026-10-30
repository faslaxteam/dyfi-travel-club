-- (a) Public settings now include the contact details for the Contact page and footer
drop function if exists public.get_public_settings();
create function public.get_public_settings()
returns table (
  whatsapp_number text,
  contact_details text,
  infant_max_age int,
  upper_age_limit int,
  max_infants_per_adult int
)
language sql stable security definer set search_path = public as $$
  select whatsapp_number, contact_details, infant_max_age, upper_age_limit, max_infants_per_adult
  from public.settings where id = 1;
$$;

-- (b) Reviews: one per booking, read and written only through functions
create table public.trip_reviews (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  booking_id uuid not null unique references public.bookings (id) on delete cascade,
  reviewer_name text not null,
  rating int not null check (rating between 1 and 5),
  comment text check (comment is null or char_length(comment) <= 1000),
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);
create index on public.trip_reviews (trip_id, created_at desc);

alter table public.trip_reviews enable row level security;
create policy "reviews admin all" on public.trip_reviews
  for all using (public.is_admin()) with check (public.is_admin());

-- A trip is completed after its end date (India time) or once archived
create function public._is_completed(p_start date, p_end date, p_status trip_status)
returns boolean language sql stable as $$
  select coalesce(coalesce(p_end, p_start) < (now() at time zone 'Asia/Kolkata')::date, false)
         or p_status = 'archived';
$$;

-- What the confirmation page needs to know about reviewing
create function public.get_review_state(p_ref text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'cancelled', b.status = 'cancelled',
    'completed', public._is_completed(t.start_date, t.end_date, t.status),
    'reviewed', r.id is not null,
    'can_review', b.status <> 'cancelled' and r.id is null
                  and public._is_completed(t.start_date, t.end_date, t.status),
    'rating', r.rating,
    'comment', r.comment
  )
  from bookings b
  join trips t on t.id = b.trip_id
  left join trip_reviews r on r.booking_id = b.id
  where b.reference = upper(btrim(p_ref));
$$;

create function public.submit_review(p_ref text, p_rating int, p_comment text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  b bookings%rowtype;
  t trips%rowtype;
  v_comment text := nullif(btrim(coalesce(p_comment, '')), '');
begin
  if p_rating is null or p_rating not between 1 and 5
     or (v_comment is not null and char_length(v_comment) > 1000) then
    return jsonb_build_object('ok', false, 'code', 'invalid_input');
  end if;

  select * into b from bookings where reference = upper(btrim(p_ref));
  if not found or b.status = 'cancelled' then
    return jsonb_build_object('ok', false, 'code', 'not_found');
  end if;

  select * into t from trips where id = b.trip_id;
  if not public._is_completed(t.start_date, t.end_date, t.status) then
    return jsonb_build_object('ok', false, 'code', 'not_completed');
  end if;

  begin
    insert into trip_reviews (trip_id, booking_id, reviewer_name, rating, comment)
    values (t.id, b.id, b.booker_name, p_rating, v_comment);
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'code', 'already_reviewed');
  end;

  return jsonb_build_object('ok', true);
end $$;

-- Public read: first name only, visible reviews only. p_trip_id null = all trips.
create function public.get_reviews(p_trip_id uuid default null, p_limit int default 20) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'count', count(*),
    'average', round(avg(r.rating)::numeric, 1),
    'reviews', coalesce((
      select jsonb_agg(x) from (
        select jsonb_build_object(
                 'name', split_part(r2.reviewer_name, ' ', 1),
                 'rating', r2.rating,
                 'comment', r2.comment,
                 'trip_title', t2.title) as x
        from trip_reviews r2
        join trips t2 on t2.id = r2.trip_id
        where r2.is_visible and (p_trip_id is null or r2.trip_id = p_trip_id)
        order by r2.created_at desc
        limit least(greatest(p_limit, 0), 50)
      ) s), '[]'::jsonb)
  )
  from trip_reviews r
  where r.is_visible and (p_trip_id is null or r.trip_id = p_trip_id);
$$;

revoke all on function public.get_review_state(text) from public;
revoke all on function public.submit_review(text, int, text) from public;
revoke all on function public.get_reviews(uuid, int) from public;
grant execute on function public.get_review_state(text) to anon, authenticated;
grant execute on function public.submit_review(text, int, text) to anon, authenticated;
grant execute on function public.get_reviews(uuid, int) to anon, authenticated;