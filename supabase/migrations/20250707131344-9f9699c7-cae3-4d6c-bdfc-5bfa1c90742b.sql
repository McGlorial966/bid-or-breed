
-- Fix default account type from 'bidder' to 'general_user'
ALTER TABLE public.profiles 
ALTER COLUMN account_type SET DEFAULT 'general_user';

-- Update existing user mcgthegreat@gmail.com to admin if they exist
UPDATE public.profiles 
SET account_type = 'admin' 
WHERE email = 'mcgthegreat@gmail.com';
