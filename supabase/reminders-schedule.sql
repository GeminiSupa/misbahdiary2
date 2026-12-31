-- Sends reminders every 15 minutes. Run it once in the Supabase SQL editor, after the site is
-- deployed. Without it reminders go out once a day, so "two hours before" would often be missed.
--
-- 1. Replace YOUR_CRON_SECRET with the value of CRON_SECRET in Vercel. Do not save the file with it.
-- 2. Run everything.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- The secret is kept encrypted in Supabase Vault, not in the schedule itself.
delete from vault.secrets where name = 'lawyer_diary_cron_secret';
select vault.create_secret('YOUR_CRON_SECRET', 'lawyer_diary_cron_secret');

-- A second run with the same name replaces the first.
select cron.schedule('lawyer-diary-reminders', '*/15 * * * *', $$
  select net.http_post(
    url := 'https://www.vakeeldiary.com/api/cron/reminders',
    headers := jsonb_build_object('Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'lawyer_diary_cron_secret')),
    timeout_milliseconds := 55000
  );
$$);

-- To see the last answers:  select status_code, content, created from net._http_response order by created desc limit 5;
-- To stop:                  select cron.unschedule('lawyer-diary-reminders');
