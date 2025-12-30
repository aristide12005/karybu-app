-- Enable the pg_cron extension
create extension if not exists pg_cron;

-- Create a scheduled job to run every hour
select cron.schedule(
  'delete-unconfirmed-users', -- name of the job
  '0 * * * *', -- every hour
  $$
    delete from auth.users 
    where confirmed_at is null 
    and created_at < (now() - interval '24 hours');
  $$
);

-- Note: You can view scheduled jobs with:
-- select * from cron.job;
