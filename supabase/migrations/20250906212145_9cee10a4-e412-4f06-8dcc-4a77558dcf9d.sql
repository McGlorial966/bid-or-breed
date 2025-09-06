-- Fix search path for the new function
CREATE OR REPLACE FUNCTION public.get_public_profile_info(user_id_param uuid)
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
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.full_name,
    p.account_type,
    p.profile_image_url,
    p.bio,
    p.location,
    p.website_url,
    p.created_at
  FROM public.profiles p
  WHERE p.id = user_id_param;
END;
$$;