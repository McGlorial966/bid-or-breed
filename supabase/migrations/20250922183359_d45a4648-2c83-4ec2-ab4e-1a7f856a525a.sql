-- CRITICAL SECURITY FIXES MIGRATION

-- 1. Fix chat_participants infinite recursion by creating security definer function
CREATE OR REPLACE FUNCTION public.user_can_access_chat_room(room_id_param uuid, user_id_param uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM chat_participants cp
    WHERE cp.room_id = room_id_param 
    AND cp.user_id = user_id_param 
    AND cp.is_active = true
  );
END;
$$;

-- Drop existing problematic policy and create secure one
DROP POLICY IF EXISTS "Users can view participants in their rooms" ON public.chat_participants;

CREATE POLICY "Users can view participants in their rooms" 
ON public.chat_participants 
FOR SELECT 
USING (public.user_can_access_chat_room(room_id, auth.uid()));

-- 2. Secure admin_invitations table - remove public access
DROP POLICY IF EXISTS "Anyone can view invitations by token" ON public.admin_invitations;

CREATE POLICY "Users can view invitations by their token only" 
ON public.admin_invitations 
FOR SELECT 
USING (
  -- Allow access only to invited email or admins
  (
    SELECT email FROM auth.users WHERE id = auth.uid()
  ) = admin_invitations.email
  OR EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND account_type = 'admin'
  )
);

-- 3. Secure payment_methods table - restrict to owner only
DROP POLICY IF EXISTS "Users can manage their own payment methods" ON public.payment_methods;

CREATE POLICY "Users can view their own payment methods" 
ON public.payment_methods 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own payment methods" 
ON public.payment_methods 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own payment methods" 
ON public.payment_methods 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own payment methods" 
ON public.payment_methods 
FOR DELETE 
USING (auth.uid() = user_id);

-- 4. Secure verification_documents table - add admin access for review
DROP POLICY IF EXISTS "Users can view their own documents" ON public.verification_documents;

CREATE POLICY "Users can view their own documents" 
ON public.verification_documents 
FOR SELECT 
USING (
  auth.uid() = user_id 
  OR EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND account_type = 'admin'
  )
);

-- 5. Fix database functions - add missing search_path settings
CREATE OR REPLACE FUNCTION public.get_user_average_rating(user_id_param uuid)
RETURNS numeric
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    SELECT COALESCE(AVG(rating::DECIMAL), 0)
    FROM ratings_reviews 
    WHERE reviewed_user_id = user_id_param 
    AND admin_approved = true
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_user_review_count(user_id_param uuid)
RETURNS integer
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    SELECT COUNT(*)::INTEGER
    FROM ratings_reviews 
    WHERE reviewed_user_id = user_id_param 
    AND admin_approved = true
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user_verification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO user_verification_status (user_id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_wallet_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_post_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_user_wallet()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO user_wallets (user_id, balance, currency)
  VALUES (NEW.id, 0.00, COALESCE(NEW.preferred_currency, 'USD'));
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_public_verification_info(user_id_param uuid)
RETURNS TABLE(verification_level text, identity_verified boolean)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    uvs.verification_level,
    uvs.identity_verified
  FROM user_verification_status uvs
  WHERE uvs.user_id = user_id_param;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_public_profile_info(user_id_param uuid)
RETURNS TABLE(id uuid, full_name text, account_type text, profile_image_url text, bio text, location text, website_url text, created_at timestamp with time zone)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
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
  FROM profiles p
  WHERE p.id = user_id_param;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_wallet_transaction(p_user_id uuid, p_wallet_id uuid, p_action_type text, p_amount numeric, p_previous_balance numeric, p_new_balance numeric, p_description text DEFAULT NULL::text, p_transaction_reference text DEFAULT NULL::text, p_created_by uuid DEFAULT NULL::uuid, p_metadata jsonb DEFAULT NULL::jsonb)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  log_id UUID;
BEGIN
  INSERT INTO wallet_audit_logs (
    user_id, wallet_id, action_type, amount, previous_balance, new_balance,
    description, transaction_reference, created_by, metadata
  ) VALUES (
    p_user_id, p_wallet_id, p_action_type, p_amount, p_previous_balance, p_new_balance,
    p_description, p_transaction_reference, p_created_by, p_metadata
  ) RETURNING id INTO log_id;
  
  RETURN log_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_public_business_info(business_id_param uuid)
RETURNS TABLE(id uuid, user_id uuid, business_type text, business_name text, business_description text, website_url text, specializations text[], available_breeds text[], years_in_business integer, business_logo_url text, business_images text[], services_offered text[], created_at timestamp with time zone, is_active boolean)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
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
  FROM business_profiles bp
  WHERE bp.id = business_id_param AND bp.is_active = true;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_public_business_listings(business_type_param text DEFAULT NULL::text)
RETURNS TABLE(id uuid, user_id uuid, business_type text, business_name text, business_description text, website_url text, specializations text[], available_breeds text[], years_in_business integer, business_logo_url text, business_images text[], services_offered text[], created_at timestamp with time zone)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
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
  FROM business_profiles bp
  WHERE bp.is_active = true
  AND (business_type_param IS NULL OR bp.business_type = business_type_param)
  ORDER BY bp.created_at DESC;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Insert profile
  INSERT INTO profiles (id, full_name, email)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.email
  );
  
  -- Initialize user rewards
  INSERT INTO user_rewards (user_id, points, level, experience_points, total_earned_points)
  VALUES (NEW.id, 0, 1, 0, 0);
  
  RETURN NEW;
END;
$$;