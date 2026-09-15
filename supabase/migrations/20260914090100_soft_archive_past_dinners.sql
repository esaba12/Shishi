-- Past dinners were hard-deleted 30 days after happening, cascading away sponsor_donations, rsvps,
-- potluck_items, and messages with them (all `on delete cascade`). Replace the delete with a soft
-- archive that still scrubs the sensitive field the original 30-day window was protecting
-- (exact_address), so donation/reputation history survives indefinitely instead of on a rolling
-- 30-day cycle. Threshold matches delete_expired_dinners() exactly: dinners.date, not updated_at.

alter table dinners add column archived_at timestamptz;

create or replace function archive_expired_dinners() returns void
language sql as $$
  update dinners set archived_at = now(), exact_address = null
  where status = 'past' and archived_at is null and date < current_date - interval '30 days';
$$;

-- cron.schedule upserts by job name, so re-running this migration is safe.
select cron.unschedule('delete-expired-dinners-daily');
select cron.schedule('archive-expired-dinners-daily', '15 3 * * *', $$select archive_expired_dinners()$$);

drop function if exists delete_expired_dinners();
