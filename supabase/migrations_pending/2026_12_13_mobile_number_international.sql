-- Let students outside India save their WhatsApp number.
--
-- Today profiles.mobile_number only accepts a 10-digit Indian mobile, so a
-- number from Singapore, the UAE or anywhere else is refused when saved.
-- After this, it also accepts "+" followed by the country code and number
-- (8 to 15 digits, no leading zero), e.g. +6591234567. Every number already
-- saved stays valid and unchanged.
--
-- Safe to run more than once.

alter table public.profiles
  drop constraint if exists profiles_mobile_number_check;

alter table public.profiles
  add constraint profiles_mobile_number_check
  check (
    mobile_number is null
    or mobile_number ~ '^[6-9][0-9]{9}$'
    or mobile_number ~ '^\+[1-9][0-9]{7,14}$'
  );
