
-- Add currency and exchange rate support to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS preferred_currency text DEFAULT 'USD';

-- Create exchange_rates table for currency conversion
CREATE TABLE IF NOT EXISTS public.exchange_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  base_currency text NOT NULL DEFAULT 'USD',
  target_currency text NOT NULL,
  rate numeric(10,6) NOT NULL,
  updated_at timestamp with time zone DEFAULT now(),
  UNIQUE(base_currency, target_currency)
);

-- Insert initial exchange rates (mock data - in production would come from API)
INSERT INTO public.exchange_rates (base_currency, target_currency, rate) VALUES
('USD', 'EUR', 0.92),
('USD', 'GBP', 0.79),
('USD', 'JPY', 149.50),
('USD', 'CAD', 1.36),
('USD', 'AUD', 1.52),
('USD', 'ZAR', 18.75),
('EUR', 'USD', 1.09),
('GBP', 'USD', 1.27),
('JPY', 'USD', 0.0067),
('CAD', 'USD', 0.74),
('AUD', 'USD', 0.66),
('ZAR', 'USD', 0.053)
ON CONFLICT (base_currency, target_currency) DO UPDATE SET 
  rate = EXCLUDED.rate,
  updated_at = EXCLUDED.updated_at;

-- Enable RLS on exchange_rates
ALTER TABLE public.exchange_rates ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read exchange rates
CREATE POLICY "Anyone can view exchange rates" ON public.exchange_rates
  FOR SELECT USING (true);

-- Create business_profiles table for both breeders and bidders
CREATE TABLE IF NOT EXISTS public.business_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  business_type text NOT NULL CHECK (business_type IN ('breeder', 'bidder')),
  business_name text NOT NULL,
  business_description text,
  business_address text,
  business_phone text,
  business_email text,
  website_url text,
  specializations text[],
  available_breeds text[],
  years_in_business integer,
  license_number text,
  business_logo_url text,
  business_images text[],
  operating_hours jsonb,
  social_media_links jsonb,
  services_offered text[],
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  is_active boolean DEFAULT true,
  UNIQUE(user_id, business_type)
);

-- Enable RLS on business_profiles
ALTER TABLE public.business_profiles ENABLE ROW LEVEL SECURITY;

-- RLS policies for business_profiles
CREATE POLICY "Users can view all active business profiles" ON public.business_profiles
  FOR SELECT USING (is_active = true);

CREATE POLICY "Users can manage their own business profiles" ON public.business_profiles
  FOR ALL USING (auth.uid() = user_id);

-- Create payment_methods table for storing user payment info
CREATE TABLE IF NOT EXISTS public.payment_methods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  payment_type text NOT NULL CHECK (payment_type IN ('card', 'paypal', 'bank_transfer')),
  is_default boolean DEFAULT false,
  card_last_four text,
  card_brand text,
  card_exp_month integer,
  card_exp_year integer,
  paypal_email text,
  bank_account_name text,
  bank_name text,
  bank_account_last_four text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  is_active boolean DEFAULT true
);

-- Enable RLS on payment_methods
ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;

-- RLS policies for payment_methods
CREATE POLICY "Users can manage their own payment methods" ON public.payment_methods
  FOR ALL USING (auth.uid() = user_id);
