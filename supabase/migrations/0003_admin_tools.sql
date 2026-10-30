-- (a) Hide the WhatsApp group link from the public API
revoke select on public.trips from anon;
grant select (id, title, destination, start_date, end_date, itinerary, inclusions,
              exclusions, boarding_point, boarding_time, rules, price_per_seat,
              capacity, cover_image_path, status, created_at, updated_at)
  on public.trips to anon;

-- (b) One internal booking function used by the public form and the Secretary
create or replace function public._book_party(
  p_trip_id uuid, p_name text, p_place text, p_age int, p_gender gender_type,
  p_phone text, p_members jsonb, p_source booking_source, p_skip_upper boolean
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  s settings%rowtype;
  t trips%rowtype;
  m jsonb;
  v_name text := btrim(coalesce(p_name, ''));
  v_place text := btrim(coalesce(p_place, ''));
  v_phone text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  v_ages int[];
  v_age int;
  v_mname text;
  v_infants int := 0;
  v_seats int := 0;
  v_adults int := 0;
  v_used int;
  v_ref text;
  v_booking uuid;
  v_amount numeric(10, 2);
begin
  p_members := coalesce(p_members, '[]'::jsonb);

  if length(v_phone) = 12 and left(v_phone, 2) = '91' then
    v_phone := right(v_phone, 10);
  end if;

  if v_name = '' or v_place = '' or p_gender is null
     or p_age is null or p_age < 0 or p_age > 120
     or v_phone !~ '^[0-9]{10}$'
     or jsonb_typeof(p_members) <> 'array'
     or jsonb_array_length(p_members) > 9 then
    return jsonb_build_object('ok', false, 'code', 'invalid_input');
  end if;

  v_ages := array[p_age];
  for m in select value from jsonb_array_elements(p_members) loop
    v_mname := btrim(coalesce(m ->> 'name', ''));
    if v_mname = '' or coalesce(m ->> 'age', '') !~ '^[0-9]{1,3}$'
       or (m ->> 'age')::int > 120 then
      return jsonb_build_object('ok', false, 'code', 'invalid_input');
    end if;
    v_ages := v_ages || (m ->> 'age')::int;
  end loop;

  select * into s from settings where id = 1;

  select * into t from trips
   where id = p_trip_id
     and (status = 'published' or (p_source = 'secretary' and status = 'closed'))
   for update;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'trip_unavailable');
  end if;

  foreach v_age in array v_ages loop
    if v_age > s.upper_age_limit and not p_skip_upper then
      return jsonb_build_object('ok', false, 'code', 'over_age');
    elsif v_age <= s.infant_max_age then
      v_infants := v_infants + 1;
    else
      v_seats := v_seats + 1;
      if v_age >= 18 then v_adults := v_adults + 1; end if;
    end if;
  end loop;

  if v_infants > 0 and v_adults = 0 then
    return jsonb_build_object('ok', false, 'code', 'infant_without_adult');
  end if;
  if v_infants > v_adults * s.max_infants_per_adult then
    return jsonb_build_object('ok', false, 'code', 'too_many_infants');
  end if;

  select coalesce(sum(seats_used), 0) into v_used
    from bookings where trip_id = t.id and status <> 'cancelled';

  if v_seats > t.capacity - v_used then
    return jsonb_build_object('ok', false, 'code', 'not_enough_seats',
                              'seats_left', greatest(t.capacity - v_used, 0));
  end if;

  loop
    v_ref := 'DT-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
    exit when not exists (select 1 from bookings where reference = v_ref);
  end loop;

  v_amount := v_seats * t.price_per_seat;

  insert into bookings (trip_id, reference, booker_name, place, age, gender, phone,
                        status, seats_used, infant_count, headcount, amount_due, source)
  values (t.id, v_ref, v_name, v_place, p_age, p_gender, v_phone,
          'confirmed', v_seats, v_infants, array_length(v_ages, 1), v_amount, p_source)
  returning id into v_booking;

  insert into participants (booking_id, name, age, needs_seat, is_main, sort_order)
  values (v_booking, v_name, p_age, p_age > s.infant_max_age, true, 0);

  insert into participants (booking_id, name, age, needs_seat, is_main, sort_order)
  select v_booking, btrim(e.value ->> 'name'), (e.value ->> 'age')::int,
         (e.value ->> 'age')::int > s.infant_max_age, false, e.ord::int
  from jsonb_array_elements(p_members) with ordinality as e(value, ord);

  return jsonb_build_object('ok', true, 'reference', v_ref,
                            'seats_used', v_seats, 'amount_due', v_amount);
end $$;

revoke all on function public._book_party(uuid, text, text, int, gender_type, text, jsonb, booking_source, boolean)
  from public, anon, authenticated;

-- Public entry point: same signature as Phase 2, now a thin wrapper
create or replace function public.create_booking(
  p_trip_id uuid, p_name text, p_place text, p_age int, p_gender gender_type,
  p_phone text, p_members jsonb default '[]'::jsonb
) returns jsonb
language sql security definer set search_path = public as $$
  select public._book_party(p_trip_id, p_name, p_place, p_age, p_gender, p_phone,
                            p_members, 'online', false);
$$;

-- Secretary entry point: admin only, may exceed the upper age limit
create or replace function public.admin_create_booking(
  p_trip_id uuid, p_name text, p_place text, p_age int, p_gender gender_type,
  p_phone text, p_members jsonb default '[]'::jsonb
) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  return public._book_party(p_trip_id, p_name, p_place, p_age, p_gender, p_phone,
                            p_members, 'secretary', true);
end $$;

revoke all on function public.admin_create_booking(uuid, text, text, int, gender_type, text, jsonb) from public, anon;
grant execute on function public.admin_create_booking(uuid, text, text, int, gender_type, text, jsonb) to authenticated;

-- (c) Reinstate a cancelled booking only if seats are still free
create or replace function public.reinstate_booking(p_booking_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  b bookings%rowtype;
  t trips%rowtype;
  v_used int;
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;

  select * into b from bookings where id = p_booking_id;
  if not found or b.status <> 'cancelled' then
    return jsonb_build_object('ok', false, 'code', 'not_cancelled');
  end if;

  select * into t from trips where id = b.trip_id for update;
  select coalesce(sum(seats_used), 0) into v_used
    from bookings where trip_id = t.id and status <> 'cancelled';

  if b.seats_used > t.capacity - v_used then
    return jsonb_build_object('ok', false, 'code', 'not_enough_seats',
                              'short', b.seats_used - (t.capacity - v_used));
  end if;

  update bookings
     set status = case when paid_date is not null then 'paid'::booking_status
                       else 'confirmed'::booking_status end,
         cancel_reason = null
   where id = b.id;

  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.reinstate_booking(uuid) from public, anon;
grant execute on function public.reinstate_booking(uuid) to authenticated;