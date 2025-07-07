
-- Create password reset functionality
-- The password_reset_tokens table already exists, so let's ensure it has proper constraints and indexes

-- Add index for faster token lookups
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_token ON password_reset_tokens(token);
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_id ON password_reset_tokens(user_id);

-- Create function to clean up expired tokens
CREATE OR REPLACE FUNCTION public.cleanup_expired_password_tokens()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM public.password_reset_tokens 
  WHERE expires_at < now() OR used = true;
END;
$$;

-- Create function to generate password reset token
CREATE OR REPLACE FUNCTION public.create_password_reset_token(user_email text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_record record;
  reset_token uuid;
BEGIN
  -- Find user by email
  SELECT id INTO user_record FROM auth.users WHERE email = user_email;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found';
  END IF;
  
  -- Generate new token
  reset_token := gen_random_uuid();
  
  -- Clean up old tokens for this user
  DELETE FROM public.password_reset_tokens WHERE user_id = user_record.id;
  
  -- Insert new token (expires in 1 hour)
  INSERT INTO public.password_reset_tokens (user_id, token, expires_at)
  VALUES (user_record.id, reset_token::text, now() + interval '1 hour');
  
  RETURN reset_token;
END;
$$;

-- Create function to validate and use password reset token
CREATE OR REPLACE FUNCTION public.validate_password_reset_token(reset_token text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  token_record record;
BEGIN
  -- Find valid token
  SELECT user_id INTO token_record 
  FROM public.password_reset_tokens 
  WHERE token = reset_token 
    AND expires_at > now() 
    AND used = false;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid or expired token';
  END IF;
  
  -- Mark token as used
  UPDATE public.password_reset_tokens 
  SET used = true 
  WHERE token = reset_token;
  
  RETURN token_record.user_id;
END;
$$;

-- Enable RLS on password_reset_tokens (already enabled but let's ensure proper policies)
-- The existing policy "System can manage password reset tokens" should handle this
