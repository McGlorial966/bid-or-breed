
-- Drop the existing check constraint that doesn't include 'admin'
ALTER TABLE public.profiles 
DROP CONSTRAINT IF EXISTS profiles_account_type_check;

-- Add a new check constraint that includes all valid account types including 'admin'
ALTER TABLE public.profiles 
ADD CONSTRAINT profiles_account_type_check 
CHECK (account_type IN ('general_user', 'bidder', 'breeder', 'admin'));
