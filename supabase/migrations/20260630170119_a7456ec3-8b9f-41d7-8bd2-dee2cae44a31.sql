
-- 1) Set search_path on functions missing it
ALTER FUNCTION public.get_unread_count(uuid, uuid) SET search_path = public;
ALTER FUNCTION public.mark_messages_read(uuid) SET search_path = public;
ALTER FUNCTION public.notify_new_message() SET search_path = public;
ALTER FUNCTION public.get_animal_with_images(public.animals) SET search_path = public;

-- 2) Replace permissive INSERT policies (WITH CHECK true) with service_role-only
DROP POLICY IF EXISTS "System can insert rewards" ON public.user_rewards;
CREATE POLICY "Service role manages rewards inserts" ON public.user_rewards
  FOR INSERT TO service_role WITH CHECK (true);

DROP POLICY IF EXISTS "System can insert achievements" ON public.user_achievements;
CREATE POLICY "Service role manages achievement inserts" ON public.user_achievements
  FOR INSERT TO service_role WITH CHECK (true);

DROP POLICY IF EXISTS "System can insert/update subscriptions" ON public.subscriptions;
CREATE POLICY "Service role manages subscription inserts" ON public.subscriptions
  FOR INSERT TO service_role WITH CHECK (true);

DROP POLICY IF EXISTS "System can insert verification status" ON public.user_verification_status;
CREATE POLICY "Service role inserts verification status" ON public.user_verification_status
  FOR INSERT TO service_role WITH CHECK (true);

DROP POLICY IF EXISTS "System can create escrow accounts" ON public.escrow_accounts;
CREATE POLICY "Service role creates escrow accounts" ON public.escrow_accounts
  FOR INSERT TO service_role WITH CHECK (true);

DROP POLICY IF EXISTS "System can insert admin action logs" ON public.admin_action_logs;
CREATE POLICY "Service role inserts admin action logs" ON public.admin_action_logs
  FOR INSERT TO service_role WITH CHECK (true);

DROP POLICY IF EXISTS "System can create pet passports" ON public.digital_pet_passports;
CREATE POLICY "Service role creates pet passports" ON public.digital_pet_passports
  FOR INSERT TO service_role WITH CHECK (true);

DROP POLICY IF EXISTS "System can insert wallets" ON public.user_wallets;
CREATE POLICY "Service role inserts wallets" ON public.user_wallets
  FOR INSERT TO service_role WITH CHECK (true);

DROP POLICY IF EXISTS "System can insert audit logs" ON public.wallet_audit_logs;
CREATE POLICY "Service role inserts wallet audit logs" ON public.wallet_audit_logs
  FOR INSERT TO service_role WITH CHECK (true);

DROP POLICY IF EXISTS "System can insert audit logs" ON public.security_audit_log;
CREATE POLICY "Service role inserts security audit logs" ON public.security_audit_log
  FOR INSERT TO service_role WITH CHECK (true);

DROP POLICY IF EXISTS "System can insert activities" ON public.user_activities;
CREATE POLICY "Service role inserts user activities" ON public.user_activities
  FOR INSERT TO service_role WITH CHECK (true);

DROP POLICY IF EXISTS "System can insert suspicious interactions" ON public.suspicious_interactions;
CREATE POLICY "Service role inserts suspicious interactions" ON public.suspicious_interactions
  FOR INSERT TO service_role WITH CHECK (true);

-- 3) Remove broad list/SELECT policies on public storage buckets.
-- Public buckets still serve file URLs via the CDN without an RLS check;
-- removing these policies prevents anonymous .list() enumeration.
DROP POLICY IF EXISTS "Animal images public read" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view community post images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view feed videos" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view profile photos" ON storage.objects;
