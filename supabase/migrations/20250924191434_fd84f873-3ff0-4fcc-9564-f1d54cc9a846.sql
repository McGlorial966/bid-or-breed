-- Create secure RLS policies to prevent unauthorized admin promotions
-- This fixes the critical admin privilege escalation vulnerability

-- Create a function to check if a user is a legitimate admin
CREATE OR REPLACE FUNCTION public.is_legitimate_admin(user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_account_type TEXT;
BEGIN
  -- Check if user exists and is an admin
  SELECT account_type INTO user_account_type
  FROM profiles 
  WHERE id = user_id;
  
  -- Return true only if user is actually an admin
  RETURN COALESCE(user_account_type = 'admin', FALSE);
END;
$$;

-- Drop the existing policy that allows unrestricted profile updates
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

-- Create a secure policy that prevents account_type changes by regular users
CREATE POLICY "Users can update their own profile (restricted)" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = id)
WITH CHECK (
  auth.uid() = id AND
  -- Prevent users from changing their account_type to admin
  (
    -- If current user is not an admin, they cannot change account_type at all
    (NOT public.is_legitimate_admin(auth.uid()) AND account_type = (SELECT account_type FROM profiles WHERE id = auth.uid())) OR
    -- If current user is an admin, they can make changes
    public.is_legitimate_admin(auth.uid())
  )
);

-- Create audit logging table for security events
CREATE TABLE IF NOT EXISTS public.security_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  user_id UUID,
  target_user_id UUID,
  details JSONB,
  severity TEXT DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on security audit log
ALTER TABLE public.security_audit_log ENABLE ROW LEVEL SECURITY;

-- Only admins can view all audit logs
CREATE POLICY "Admins can view all audit logs" 
ON public.security_audit_log 
FOR SELECT 
USING (public.is_legitimate_admin(auth.uid()));

-- Users can view their own audit logs
CREATE POLICY "Users can view their own audit logs" 
ON public.security_audit_log 
FOR SELECT 
USING (user_id = auth.uid());

-- System can insert audit logs
CREATE POLICY "System can insert audit logs" 
ON public.security_audit_log 
FOR INSERT 
WITH CHECK (TRUE);

-- Function to log security events
CREATE OR REPLACE FUNCTION public.log_security_event(
  event_type_param TEXT,
  user_id_param UUID DEFAULT NULL,
  target_user_id_param UUID DEFAULT NULL,
  details_param JSONB DEFAULT NULL,
  severity_param TEXT DEFAULT 'medium',
  ip_address_param TEXT DEFAULT NULL,
  user_agent_param TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  log_id UUID;
BEGIN
  INSERT INTO security_audit_log (
    event_type,
    user_id,
    target_user_id,
    details,
    severity,
    ip_address,
    user_agent
  ) VALUES (
    event_type_param,
    COALESCE(user_id_param, auth.uid()),
    target_user_id_param,
    details_param,
    severity_param,
    ip_address_param,
    user_agent_param
  ) RETURNING id INTO log_id;
  
  RETURN log_id;
END;
$$;