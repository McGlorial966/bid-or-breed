
-- Create admin account type and commission collection system
ALTER TYPE account_type ADD VALUE IF NOT EXISTS 'admin';

-- Create admin revenue account table
CREATE TABLE IF NOT EXISTS public.admin_revenue_account (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  total_commission_collected numeric(12,2) DEFAULT 0.00,
  total_escrow_fees numeric(12,2) DEFAULT 0.00,
  last_updated timestamp with time zone DEFAULT now(),
  created_at timestamp with time zone DEFAULT now()
);

-- Create commission rates table for different services
CREATE TABLE IF NOT EXISTS public.commission_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_type text NOT NULL, -- 'animal_sale', 'auction', 'subscription', etc.
  rate_percentage numeric(5,2) NOT NULL DEFAULT 10.00,
  fixed_fee numeric(10,2) DEFAULT 0.00,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create escrow accounts table
CREATE TABLE IF NOT EXISTS public.escrow_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id uuid UNIQUE NOT NULL,
  buyer_id uuid REFERENCES public.profiles(id) NOT NULL,
  seller_id uuid REFERENCES public.profiles(id) NOT NULL,
  amount numeric(12,2) NOT NULL,
  commission_amount numeric(12,2) NOT NULL,
  escrow_fee numeric(10,2) DEFAULT 0.00,
  status text CHECK (status IN ('pending', 'funded', 'in_transit', 'delivered', 'disputed', 'released', 'refunded')) DEFAULT 'pending',
  item_type text NOT NULL, -- 'animal', 'service', etc.
  item_id uuid, -- reference to animal or service
  funded_at timestamp with time zone,
  delivery_expected_at timestamp with time zone,
  delivery_confirmed_at timestamp with time zone,
  released_at timestamp with time zone,
  dispute_reason text,
  dispute_opened_at timestamp with time zone,
  dispute_resolved_at timestamp with time zone,
  auto_release_at timestamp with time zone,
  tracking_info jsonb,
  delivery_proof jsonb,
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create escrow state transitions table for audit trail
CREATE TABLE IF NOT EXISTS public.escrow_state_transitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  escrow_id uuid REFERENCES public.escrow_accounts(id) ON DELETE CASCADE,
  from_status text,
  to_status text NOT NULL,
  reason text,
  initiated_by uuid REFERENCES public.profiles(id),
  metadata jsonb,
  created_at timestamp with time zone DEFAULT now()
);

-- Create commission collection log
CREATE TABLE IF NOT EXISTS public.commission_collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_transaction_id uuid,
  escrow_id uuid REFERENCES public.escrow_accounts(id),
  commission_amount numeric(12,2) NOT NULL,
  collection_method text DEFAULT 'automatic', -- 'automatic', 'manual', 'dispute_resolution'
  status text CHECK (status IN ('pending', 'collected', 'failed')) DEFAULT 'pending',
  collected_at timestamp with time zone,
  failed_reason text,
  created_at timestamp with time zone DEFAULT now()
);

-- Create delivery confirmations table
CREATE TABLE IF NOT EXISTS public.delivery_confirmations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  escrow_id uuid REFERENCES public.escrow_accounts(id) ON DELETE CASCADE,
  confirmation_type text CHECK (confirmation_type IN ('buyer_confirmation', 'seller_proof', 'tracking_update', 'admin_override')) NOT NULL,
  confirmed_by uuid REFERENCES public.profiles(id),
  proof_data jsonb, -- photos, documents, tracking info
  confirmation_message text,
  is_verified boolean DEFAULT false,
  verified_by uuid REFERENCES public.profiles(id),
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on all new tables
ALTER TABLE public.admin_revenue_account ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commission_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.escrow_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.escrow_state_transitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commission_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_confirmations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for admin_revenue_account
CREATE POLICY "Only admins can view revenue account" ON public.admin_revenue_account
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND account_type = 'admin'
  ));

CREATE POLICY "Only admins can update revenue account" ON public.admin_revenue_account
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND account_type = 'admin'
  ));

-- RLS Policies for commission_rates
CREATE POLICY "Anyone can view active commission rates" ON public.commission_rates
  FOR SELECT USING (is_active = true);

CREATE POLICY "Only admins can manage commission rates" ON public.commission_rates
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND account_type = 'admin'
  ));

-- RLS Policies for escrow_accounts
CREATE POLICY "Users can view their own escrow accounts" ON public.escrow_accounts
  FOR SELECT TO authenticated
  USING (buyer_id = auth.uid() OR seller_id = auth.uid());

CREATE POLICY "Admins can view all escrow accounts" ON public.escrow_accounts
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND account_type = 'admin'
  ));

CREATE POLICY "System can insert escrow accounts" ON public.escrow_accounts
  FOR INSERT TO authenticated
  WITH CHECK (buyer_id = auth.uid() OR seller_id = auth.uid());

CREATE POLICY "Participants can update escrow status" ON public.escrow_accounts
  FOR UPDATE TO authenticated
  USING (buyer_id = auth.uid() OR seller_id = auth.uid() OR EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND account_type = 'admin'
  ));

-- RLS Policies for escrow_state_transitions
CREATE POLICY "Users can view transitions for their escrows" ON public.escrow_state_transitions
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.escrow_accounts 
    WHERE id = escrow_state_transitions.escrow_id 
    AND (buyer_id = auth.uid() OR seller_id = auth.uid())
  ));

CREATE POLICY "System can insert state transitions" ON public.escrow_state_transitions
  FOR INSERT TO authenticated
  WITH CHECK (true);

-- RLS Policies for commission_collections
CREATE POLICY "Only admins can view commission collections" ON public.commission_collections
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND account_type = 'admin'
  ));

CREATE POLICY "System can insert commission collections" ON public.commission_collections
  FOR INSERT TO authenticated
  WITH CHECK (true);

-- RLS Policies for delivery_confirmations
CREATE POLICY "Users can view confirmations for their escrows" ON public.delivery_confirmations
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.escrow_accounts 
    WHERE id = delivery_confirmations.escrow_id 
    AND (buyer_id = auth.uid() OR seller_id = auth.uid())
  ));

CREATE POLICY "Users can create delivery confirmations" ON public.delivery_confirmations
  FOR INSERT TO authenticated
  WITH CHECK (confirmed_by = auth.uid());

-- Insert default commission rates
INSERT INTO public.commission_rates (service_type, rate_percentage, fixed_fee) VALUES
('animal_sale', 10.00, 0.00),
('auction_sale', 8.00, 5.00),
('subscription_fee', 0.00, 0.00),
('escrow_service', 2.50, 0.00)
ON CONFLICT DO NOTHING;

-- Initialize admin revenue account
INSERT INTO public.admin_revenue_account (total_commission_collected, total_escrow_fees) 
VALUES (0.00, 0.00)
ON CONFLICT DO NOTHING;

-- Create function to automatically set escrow auto-release date
CREATE OR REPLACE FUNCTION set_escrow_auto_release()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'in_transit' AND NEW.auto_release_at IS NULL THEN
    NEW.auto_release_at := NOW() + INTERVAL '14 days';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for auto-release date
CREATE TRIGGER set_escrow_auto_release_trigger
  BEFORE UPDATE ON public.escrow_accounts
  FOR EACH ROW
  EXECUTE FUNCTION set_escrow_auto_release();

-- Create function to log escrow state transitions
CREATE OR REPLACE FUNCTION log_escrow_state_transition()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.escrow_state_transitions (
      escrow_id, from_status, to_status, initiated_by, created_at
    ) VALUES (
      NEW.id, OLD.status, NEW.status, auth.uid(), NOW()
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for state transition logging
CREATE TRIGGER log_escrow_transition_trigger
  AFTER UPDATE ON public.escrow_accounts
  FOR EACH ROW
  EXECUTE FUNCTION log_escrow_state_transition();
