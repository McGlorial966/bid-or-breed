DROP VIEW IF EXISTS public.public_profile_counts;
DROP FUNCTION IF EXISTS public.get_public_profile_info(uuid);

CREATE FUNCTION public.get_public_profile_info(user_id_param uuid)
RETURNS TABLE(
  id uuid,
  full_name text,
  account_type text,
  profile_image_url text,
  bio text,
  location text,
  website_url text,
  created_at timestamp with time zone
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    p.id,
    p.full_name,
    p.account_type,
    p.profile_image_url,
    p.bio,
    COALESCE(
      NULLIF(CONCAT_WS(', ', NULLIF(p.city, ''), NULLIF(p.state, ''), NULLIF(p.country, '')), ''),
      NULLIF(p.address, '')
    ),
    p.website_url,
    p.created_at
  FROM public.profiles p
  WHERE p.id = user_id_param;
$$;

REVOKE ALL ON FUNCTION public.get_public_profile_info(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_profile_info(uuid) TO anon, authenticated, service_role;