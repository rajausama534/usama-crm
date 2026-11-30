-- Security audit 30 Nov 2026. NOT APPLIED: needs Usama's yes before it runs on the live database.
-- Nothing here changes what any signed-in person can see today; it removes leftover grants and one linter warning.

-- 1. Fixed search_path for crm_norm_phone (Supabase linter 0011). The function only uses built-ins.
alter function public.crm_norm_phone(text) set search_path = pg_catalog, public;

-- 2. Old one-off backup tables in the public API schema. RLS already hides their rows, but nobody needs to reach
--    them through the API at all. Remove API access only; the data stays. (Dropping them is a separate decision.)
revoke all on table
  public.owner_activities_alana_wrong_notes_20261019,
  public.owner_activities_pre_shortname_dedupe_20261009,
  public.owner_activities_villa33_backup_20261014,
  public.owners_merged_20261020,
  public.owners_pre_sep2026_import_backup_20261009,
  public.owners_pre_shortname_dedupe_20261009,
  public.owners_pre_unit_dedupe_20261014,
  public.owners_villa33_backup_20261014,
  public.owner_merge_plan
from anon, authenticated;
