
-- Create user_wallets table to replace mock data
CREATE TABLE public.user_wallets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
  balance DECIMAL(10,2) DEFAULT 0.00 NOT NULL,
  currency TEXT DEFAULT 'USD' NOT NULL,
  subscription_status TEXT DEFAULT 'inactive',
  subscription_expires_at TIMESTAMPTZ,
  total_commission_paid DECIMAL(10,2) DEFAULT 0.00,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Create wallet_audit_logs for transaction tracking and rollback capability
CREATE TABLE public.wallet_audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  wallet_id UUID REFERENCES public.user_wallets(id) ON DELETE CASCADE NOT NULL,
  action_type TEXT NOT NULL CHECK (action_type IN ('deposit', 'withdrawal', 'commission', 'refund', 'adjustment')),
  amount DECIMAL(10,2) NOT NULL,
  previous_balance DECIMAL(10,2) NOT NULL,
  new_balance DECIMAL(10,2) NOT NULL,
  description TEXT,
  transaction_reference TEXT,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  metadata JSONB
);

-- Enable RLS on new tables
ALTER TABLE public.user_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS policies for user_wallets
CREATE POLICY "Users can view their own wallet" ON public.user_wallets
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can update their own wallet" ON public.user_wallets
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "System can insert wallets" ON public.user_wallets
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view all wallets" ON public.user_wallets
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND account_type = 'admin'
  ));

-- RLS policies for wallet_audit_logs
CREATE POLICY "Users can view their own audit logs" ON public.wallet_audit_logs
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "System can insert audit logs" ON public.wallet_audit_logs
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view all audit logs" ON public.wallet_audit_logs
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND account_type = 'admin'
  ));

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_wallet_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_wallets_updated_at
  BEFORE UPDATE ON public.user_wallets
  FOR EACH ROW
  EXECUTE FUNCTION public.update_wallet_updated_at();

-- Function to create wallet for new users
CREATE OR REPLACE FUNCTION public.create_user_wallet()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_wallets (user_id, balance, currency)
  VALUES (NEW.id, 0.00, COALESCE(NEW.preferred_currency, 'USD'));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create wallet when profile is created
CREATE TRIGGER create_wallet_on_profile_insert
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.create_user_wallet();

-- Function to log wallet transactions
CREATE OR REPLACE FUNCTION public.log_wallet_transaction(
  p_user_id UUID,
  p_wallet_id UUID,
  p_action_type TEXT,
  p_amount DECIMAL,
  p_previous_balance DECIMAL,
  p_new_balance DECIMAL,
  p_description TEXT DEFAULT NULL,
  p_transaction_reference TEXT DEFAULT NULL,
  p_created_by UUID DEFAULT NULL,
  p_metadata JSONB DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  log_id UUID;
BEGIN
  INSERT INTO public.wallet_audit_logs (
    user_id, wallet_id, action_type, amount, previous_balance, new_balance,
    description, transaction_reference, created_by, metadata
  ) VALUES (
    p_user_id, p_wallet_id, p_action_type, p_amount, p_previous_balance, p_new_balance,
    p_description, p_transaction_reference, p_created_by, p_metadata
  ) RETURNING id INTO log_id;
  
  RETURN log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fix admin account for mcgthegreat@gmail.com
UPDATE public.profiles 
SET account_type = 'admin' 
WHERE email = 'mcgthegreat@gmail.com';

-- Enable realtime for wallet updates
ALTER TABLE public.user_wallets REPLICA IDENTITY FULL;
ALTER TABLE public.wallet_transactions REPLICA IDENTITY FULL;
ALTER TABLE public.wallet_audit_logs REPLICA IDENTITY FULL;

-- Add tables to realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_wallets;
ALTER PUBLICATION supabase_realtime ADD TABLE public.wallet_transactions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.wallet_audit_logs;
