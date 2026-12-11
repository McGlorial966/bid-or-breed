DROP FUNCTION IF EXISTS public.get_public_profile_counts(uuid);

CREATE OR REPLACE VIEW public.public_profile_counts
WITH (security_barrier = true)
AS
WITH target_users AS (
  SELECT user_id FROM public.user_posts
  UNION
  SELECT follower_id FROM public.user_follows
  UNION
  SELECT following_id FROM public.user_follows
)
SELECT
  targets.user_id,
  (SELECT count(*) FROM public.user_follows f WHERE f.following_id = targets.user_id) AS followers,
  (SELECT count(*) FROM public.user_follows f WHERE f.follower_id = targets.user_id) AS following,
  (SELECT count(*) FROM public.user_posts p WHERE p.user_id = targets.user_id) AS posts
FROM target_users targets;

REVOKE ALL ON public.public_profile_counts FROM PUBLIC;
GRANT SELECT ON public.public_profile_counts TO anon, authenticated, service_role;