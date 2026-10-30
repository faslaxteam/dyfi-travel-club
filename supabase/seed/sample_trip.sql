insert into public.trips
  (title, destination, start_date, end_date, itinerary, inclusions, exclusions,
   boarding_point, boarding_time, rules, price_per_seat, capacity,
   whatsapp_group_link, status)
values (
  'മൂന്നാർ ഹോളിഡേ ട്രിപ്പ്', 'മൂന്നാർ',
  current_date + 30, current_date + 32,
  E'ദിവസം 1: രാത്രി പുറപ്പെടൽ\nദിവസം 2: തേയിലത്തോട്ടം, എക്കോ പോയിന്റ്\nദിവസം 3: തിരിച്ച് യാത്ര',
  E'ബസ് യാത്ര\nതാമസം\nപ്രഭാത ഭക്ഷണം',
  E'ഉച്ച, രാത്രി ഭക്ഷണം\nവ്യക്തിപരമായ ചെലവുകൾ',
  'കണ്ണൂർ ബസ് സ്റ്റാൻഡ്', 'രാത്രി 9:00',
  E'65 വയസ്സിന് മുകളിലുള്ളവർക്ക് പ്രവേശനമില്ല\n6 വയസ്സുവരെ കുട്ടികൾ മടിയിൽ ഇരിക്കണം',
  1800, 40,
  'https://chat.whatsapp.com/REPLACE_WITH_REAL_LINK',
  'published'
);