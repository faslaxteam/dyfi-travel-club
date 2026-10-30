-- Controlled public booking operation + confirmation lookup.
-- Public users never read the bookings table; they only call these functions.

create or replace function public.create_booking(
  p_trip_id uuid,
  p_name text,
  p_place text,
  p_age int,
  p_gender gender_type,
  p_phone text,
  p_members jsonb default '[]'::jsonb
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

  -- Accept +91 / 91 prefix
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

  -- Lock the trip row: concurrent bookings for this trip queue up here
  select * into t from trips where id = p_trip_id and status = 'published' for update;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'trip_unavailable');
  end if;

  foreach v_age in array v_ages loop
    if v_age > s.upper_age_limit then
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
          'confirmed', v_seats, v_infants, array_length(v_ages, 1), v_amount, 'online')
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

-- Confirmation lookup by the private reference. Phone numbers are never returned.
create or replace function public.get_booking_by_ref(p_ref text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'reference', b.reference,
    'status', b.status,
    'booker_name', b.booker_name,
    'seats_used', b.seats_used,
    'infant_count', b.infant_count,
    'headcount', b.headcount,
    'amount_due', b.amount_due,
    'trip_title', t.title,
    'destination', t.destination,
    'start_date', t.start_date,
    'end_date', t.end_date,
    'boarding_point', t.boarding_point,
    'boarding_time', t.boarding_time,
    'group_link', case when b.status <> 'cancelled' then t.whatsapp_group_link end,
    'participants', (
      select coalesce(jsonb_agg(jsonb_build_object(
               'name', p.name, 'age', p.age, 'needs_seat', p.needs_seat)
               order by p.sort_order), '[]'::jsonb)
      from participants p where p.booking_id = b.id)
  )
  from bookings b join trips t on t.id = b.trip_id
  where b.reference = upper(btrim(p_ref));
$$;

revoke all on function public.create_booking(uuid, text, text, int, gender_type, text, jsonb) from public;
revoke all on function public.get_booking_by_ref(text) from public;
grant execute on function public.create_booking(uuid, text, text, int, gender_type, text, jsonb) to anon, authenticated;
grant execute on function public.get_booking_by_ref(text) to anon, authenticated;