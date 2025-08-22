-- First, drop the overly permissive policy
DROP POLICY IF EXISTS "Anyone can view basic verification info" ON public.user_verification_status;

-- Create a function to get public verification info (only basic verification badges)
CREATE OR REPLACE FUNCTION public.get_public_verification_info(user_id_param uuid)
RETURNS TABLE(
  verification_level text,
  identity_verified boolean
) 
LANGUAGE plpgsql
STABLE SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    uvs.verification_level,
    uvs.identity_verified
  FROM public.user_verification_status uvs
  WHERE uvs.user_id = user_id_param;
END;
$$;

-- Update RLS policies to be more restrictive
-- Users can only see their own full verification status
CREATE POLICY "Users can view their own verification status" 
ON public.user_verification_status 
FOR SELECT 
USING (auth.uid() = user_id);

-- Admins can still view and update verification status (keep existing admin policy)
-- System can still insert verification status (keep existing system policy)