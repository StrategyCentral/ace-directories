-- 2026-12-04, from the Mission Control audit.
-- 1. Entries that are not law practices (insurers, estate agencies, a training college).
update lawyers set status = 'removed', updated_at = now()
where status = 'live' and is_claimed = false and full_name in (
  'Ace Insurance Limited','Allianz Australia Insurance Ltd','CGU Insurance','May Real Estate',
  'Barossa Real Estate Pty Ltd','Carter Real Estate','Mason Gray Strange Real Estate',
  'MMJ Real Estate','Real EstateTraining College');

-- 2. Duplicate records of the same firm in the same suburb ("&" vs "and", stray
--    punctuation). Keep the best record, fold the others into it, and redirect.
create temporary table dup on commit drop as
with n as (
  select id, slug, phone, practice_areas, is_claimed, profile_score, created_at, suburb_id,
         lower(regexp_replace(regexp_replace(full_name,'\s*&\s*',' and ','g'),'[^a-zA-Z0-9]+','','g')) k
  from lawyers where status = 'live' and parent_listing_id is null and suburb_id is not null
), ranked as (
  select *, row_number() over (partition by k, suburb_id
           order by is_claimed desc, (phone is not null) desc, profile_score desc, created_at asc) rn,
         count(*) over (partition by k, suburb_id) c,
         sum(is_claimed::int) over (partition by k, suburb_id) claimed
  from n
)
select l.id loser_id, l.slug loser_slug, l.phone loser_phone, l.practice_areas loser_areas,
       w.id keeper_id, w.slug keeper_slug
from ranked l join ranked w on w.k = l.k and w.suburb_id = l.suburb_id and w.rn = 1
where l.rn > 1 and l.c > 1 and l.claimed <= 1 and l.is_claimed = false;

update lawyers w set
  phone = coalesce(w.phone, d.loser_phone),
  phone_display = coalesce(w.phone_display, d.loser_phone),
  updated_at = now()
from (select distinct on (keeper_id) keeper_id, loser_phone from dup where loser_phone is not null) d
where w.id = d.keeper_id and w.phone is null;

insert into redirects (from_path, to_path, status_code, note)
select '/firm/' || loser_slug, '/firm/' || keeper_slug, 301, 'duplicate merged 2026-12-04' from dup;

update lawyers set status = 'removed', updated_at = now() where id in (select loser_id from dup);
