
-- Update subscriptions table to track $100 monthly bidder subscriptions
ALTER TABLE public.subscriptions 
ADD COLUMN amount DECIMAL(10,2) DEFAULT 100.00,
ADD COLUMN currency TEXT DEFAULT 'USD',
ADD COLUMN paypal_transaction_id TEXT,
ADD COLUMN next_billing_date TIMESTAMPTZ,
ADD COLUMN subscription_type TEXT DEFAULT 'bidder_monthly';

-- Update wallet_transactions to track commission types
ALTER TABLE public.wallet_transactions 
ADD COLUMN commission_percentage DECIMAL(5,2),
ADD COLUMN original_sale_amount DECIMAL(10,2),
ADD COLUMN paypal_reference TEXT;

-- Create a new table for commission tracking
CREATE TABLE public.commission_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  sale_transaction_id UUID REFERENCES public.wallet_transactions(id),
  original_amount DECIMAL(10,2) NOT NULL,
  commission_percentage DECIMAL(5,2) NOT NULL DEFAULT 10.00,
  commission_amount DECIMAL(10,2) NOT NULL,
  net_amount DECIMAL(10,2) NOT NULL,
  paypal_reference TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ
);

-- Enable RLS on commission_transactions
ALTER TABLE public.commission_transactions ENABLE ROW LEVEL SECURITY;

-- Create RLS policy for commission_transactions
CREATE POLICY "Users can view their own commission transactions" ON public.commission_transactions
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "System can insert commission transactions" ON public.commission_transactions
  FOR INSERT WITH CHECK (true);

-- Create a function to calculate commission
CREATE OR REPLACE FUNCTION public.calculate_breeder_commission(
  sale_amount DECIMAL,
  commission_rate DECIMAL DEFAULT 10.00
) RETURNS TABLE (
  commission_amount DECIMAL,
  net_amount DECIMAL
) AS $$
BEGIN
  RETURN QUERY SELECT 
    ROUND(sale_amount * (commission_rate / 100), 2) as commission_amount,
    ROUND(sale_amount * (1 - commission_rate / 100), 2) as net_amount;
END;
$$ LANGUAGE plpgsql;

-- Update user_wallets to track subscription status
ALTER TABLE public.user_wallets 
ADD COLUMN subscription_status TEXT DEFAULT 'inactive',
ADD COLUMN subscription_expires_at TIMESTAMPTZ,
ADD COLUMN total_commission_paid DECIMAL(10,2) DEFAULT 0.00;
