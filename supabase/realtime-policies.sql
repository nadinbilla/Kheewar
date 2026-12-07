-- Run this SQL in the Supabase SQL Editor.
-- Enable Anonymous Sign-Ins in Authentication > Sign In / Providers > Anonymous.
-- These policies allow authenticated app users (including anonymous-auth users)
-- to join and exchange realtime events only on Kheewar destination topics.

create policy "Kheewar users can receive destination events"
on realtime.messages
for select
to authenticated
using (realtime.topic() like 'destination:%');

create policy "Kheewar users can send destination events"
on realtime.messages
for insert
to authenticated
with check (realtime.topic() like 'destination:%');
