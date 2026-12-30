-- Run once in Supabase Dashboard > SQL Editor.
-- Tracks booking confirmation email delivery so checkout verification and Razorpay webhooks never send duplicates.
begin;

alter table public.bookings
  add column if not exists confirmation_email_sent_at timestamptz;

commit;
