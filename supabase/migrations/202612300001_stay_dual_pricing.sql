-- Run once in Supabase Dashboard > SQL Editor.
-- Adds both per-person and per-couple prices to every stay option.
begin;

alter table public.staying_experiences
  add column if not exists price_per_person numeric(10,2) check (price_per_person >= 0),
  add column if not exists price_per_couple numeric(10,2) check (price_per_couple >= 0);

update public.staying_experiences
set
  price_per_person = coalesce(
    price_per_person,
    case when price_unit = 'per person' then price else round(price / 2.0, 2) end
  ),
  price_per_couple = coalesce(
    price_per_couple,
    case when price_unit = 'per couple' then price else round(price * 2.0, 2) end
  )
where price_per_person is null or price_per_couple is null;

alter table public.staying_experiences
  alter column price_per_person set not null,
  alter column price_per_couple set not null;

commit;
