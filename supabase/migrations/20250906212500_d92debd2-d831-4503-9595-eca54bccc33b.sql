-- Fix business profiles table security vulnerability
-- Drop the overly permissive policy that allows viewing all business profiles
DROP POLICY IF EXISTS "Users can view all active business profiles" ON public.business_profiles;

-- Create a secure policy for users to view their own business profiles
CREATE POLICY "Users can view their own business profile"
ON public.business_profiles
FOR SELECT
USING (auth.uid() = user_id);

-- Create a secure function to get safe public business information
CREATE OR REPLACE FUNCTION public.get_public_business_info(business_id_param uuid)
RETURNS TABLE(
  id uuid,
  user_id uuid,
  business_type text,
  business_name text,
  business_description text,
  website_url text,
  specializations text[],
  available_breeds text[],
  years_in_business integer,
  business_logo_url text,
  business_images text[],
  services_offered text[],
  created_at timestamp with time zone,
  is_active boolean
) 
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    bp.id,
    bp.user_id,
    bp.business_type,
    bp.business_name,
    bp.business_description,
    bp.website_url,
    bp.specializations,
    bp.available_breeds,
    bp.years_in_business,
    bp.business_logo_url,
    bp.business_images,
    bp.services_offered,
    bp.created_at,
    bp.is_active
  FROM public.business_profiles bp
  WHERE bp.id = business_id_param AND bp.is_active = true;
END;
$$;

-- Create a function to get all public business listings by type
CREATE OR REPLACE FUNCTION public.get_public_business_listings(business_type_param text DEFAULT NULL)
RETURNS TABLE(
  id uuid,
  user_id uuid,
  business_type text,
  business_name text,
  business_description text,
  website_url text,
  specializations text[],
  available_breeds text[],
  years_in_business integer,
  business_logo_url text,
  business_images text[],
  services_offered text[],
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
    bp.id,
    bp.user_id,
    bp.business_type,
    bp.business_name,
    bp.business_description,
    bp.website_url,
    bp.specializations,
    bp.available_breeds,
    bp.years_in_business,
    bp.business_logo_url,
    bp.business_images,
    bp.services_offered,
    bp.created_at
  FROM public.business_profiles bp
  WHERE bp.is_active = true
  AND (business_type_param IS NULL OR bp.business_type = business_type_param)
  ORDER BY bp.created_at DESC;
END;
$$;