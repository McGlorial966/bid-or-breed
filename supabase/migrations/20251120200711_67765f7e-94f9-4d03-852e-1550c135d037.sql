-- Create app_role enum if not exists
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'breeder', 'bidder', 'general_user');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Create user_roles table if not exists
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  assigned_by UUID REFERENCES auth.users(id),
  UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create improved has_role function with input validation FIRST (before policies)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Input validation
  IF _user_id IS NULL OR _role IS NULL THEN
    RETURN false;
  END IF;
  
  RETURN EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  );
END;
$$;

-- Fix is_legitimate_admin to use user_roles table instead of profiles
CREATE OR REPLACE FUNCTION public.is_legitimate_admin(user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Check user_roles table instead of profiles to avoid recursion
  RETURN EXISTS (
    SELECT 1
    FROM user_roles
    WHERE user_roles.user_id = is_legitimate_admin.user_id
      AND role = 'admin'
  );
END;
$$;

-- Drop existing policies on user_roles if they exist
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can manage all roles" ON public.user_roles;

-- Now create RLS Policies for user_roles (after functions exist)
CREATE POLICY "Users can view their own roles"
  ON public.user_roles
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
  ON public.user_roles
  FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Enhanced log_security_event with input validation
CREATE OR REPLACE FUNCTION public.log_security_event(
  event_type_param text,
  user_id_param uuid DEFAULT NULL,
  target_user_id_param uuid DEFAULT NULL,
  details_param jsonb DEFAULT NULL,
  severity_param text DEFAULT 'medium',
  ip_address_param text DEFAULT NULL,
  user_agent_param text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  log_id UUID;
BEGIN
  -- Input validation
  IF event_type_param IS NULL OR event_type_param = '' THEN
    RAISE EXCEPTION 'event_type cannot be null or empty';
  END IF;
  
  IF severity_param NOT IN ('low', 'medium', 'high', 'critical') THEN
    severity_param := 'medium';
  END IF;
  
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