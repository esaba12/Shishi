-- The capacity check in 20261214190000 reads dinners.seats_taken without a lock, so two approvals
-- racing on the same dinner both see seats_taken below capacity and both commit: capacity 2 with
-- one approved + two declined rows, approved concurrently in two transactions, ends at
-- seats_taken 2 with three seat-holding rows. Take a row lock on the dinner so the check and the
-- recount run one at a time; a waiter then re-reads the seats_taken the first transaction committed.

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
    -- FOR UPDATE serializes concurrent seat-taking on one dinner; without it both transactions
    -- read the pre-commit seats_taken and together overfill the dinner.
    select capacity, seats_taken into v_capacity, v_seats_taken
      from dinners where id = new.dinner_id for update;
    if v_seats_taken >= v_capacity then
      raise exception 'This dinner is full.';
    end if;
  end if;
  return new;
end; $$;
