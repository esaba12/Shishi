-- The capacity cap added in 20260914090000 fires only BEFORE INSERT, so a dinner could be
-- over-filled by a status change: an attendee whose rsvp was declined (or any rsvp row that
-- already exists) can be set back to 'pending'/'approved' with the dinner already full, and the
-- recount trigger then writes seats_taken above capacity. Reproduced against a scratch Postgres:
-- capacity 2 with approved + declined + approved rows takes an update of the declined row to
-- 'approved' and ends at seats_taken 3.
--
-- Enforce the cap whenever an rsvp enters a seat-holding status, and when an existing rsvp is
-- moved onto a different dinner.

create or replace function check_dinner_capacity() returns trigger
language plpgsql security definer as $$
declare
  v_capacity integer;
  v_seats_taken integer;
  v_holds_seat boolean := new.status in ('pending', 'approved');
  v_held_before boolean := false;
begin
  if tg_op = 'UPDATE' then
    v_held_before := old.status in ('pending', 'approved') and old.dinner_id = new.dinner_id;
  end if;

  -- A row that already held a seat on this dinner is not consuming a new one.
  if v_holds_seat and not v_held_before then
    select capacity, seats_taken into v_capacity, v_seats_taken from dinners where id = new.dinner_id;
    if v_seats_taken >= v_capacity then
      raise exception 'This dinner is full.';
    end if;
  end if;
  return new;
end; $$;

drop trigger if exists rsvps_check_capacity on rsvps;
create trigger rsvps_check_capacity
before insert or update on rsvps
for each row execute function check_dinner_capacity();
