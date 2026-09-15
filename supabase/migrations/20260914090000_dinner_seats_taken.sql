-- Real dinners always reported seats_taken: 0 because the column didn't exist — capacity was
-- unenforced against production data. Mirrors the existing amount_funded trigger pattern
-- (update_dinner_amount_funded() below in schema.sql) for rsvps -> dinners.seats_taken, and adds a
-- hard server-side cap so an insert can't exceed capacity regardless of client-side checks.

alter table dinners add column seats_taken integer not null default 0;

-- Backfill from existing rsvps (pending + approved count as holding a seat).
update dinners d set seats_taken = (
  select count(*) from rsvps r where r.dinner_id = d.id and r.status in ('pending', 'approved')
);

create or replace function update_dinner_seats_taken() returns trigger
language plpgsql security definer as $$
begin
  update dinners set seats_taken = (
    select count(*) from rsvps
    where dinner_id = coalesce(new.dinner_id, old.dinner_id) and status in ('pending', 'approved')
  ) where id = coalesce(new.dinner_id, old.dinner_id);
  return null;
end; $$;

create trigger rsvps_update_seats_taken
after insert or update or delete on rsvps
for each row execute function update_dinner_seats_taken();

-- Hard reject an insert that would exceed capacity. Runs before the count-refresh trigger above,
-- so it sees the pre-insert seats_taken value.
create or replace function check_dinner_capacity() returns trigger
language plpgsql security definer as $$
declare
  v_capacity integer;
  v_seats_taken integer;
begin
  select capacity, seats_taken into v_capacity, v_seats_taken from dinners where id = new.dinner_id;
  if new.status in ('pending', 'approved') and v_seats_taken >= v_capacity then
    raise exception 'This dinner is full.';
  end if;
  return new;
end; $$;

create trigger rsvps_check_capacity
before insert on rsvps
for each row execute function check_dinner_capacity();

-- dinners has a column-privilege allowlist (see schema.sql) rather than wildcard select — the new
-- column must be added to it, or authenticated clients silently can't read it.
revoke select on dinners from authenticated, anon;
grant select (id, host_id, date, start_time, capacity, seats_taken, area, kosher_level, cost_per_head,
  is_free, description, approval_mode, budget_needed, seeking_sponsorship, dinner_type_tags,
  sponsor_approved, amount_funded, status, created_at) on dinners to authenticated;
