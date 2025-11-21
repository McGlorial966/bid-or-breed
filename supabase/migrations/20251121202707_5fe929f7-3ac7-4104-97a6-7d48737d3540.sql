-- Create auction_watchers table for watchlist functionality
CREATE TABLE IF NOT EXISTS public.auction_watchers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id UUID NOT NULL REFERENCES public.auctions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(auction_id, user_id)
);

-- Enable RLS on auction_watchers
ALTER TABLE public.auction_watchers ENABLE ROW LEVEL SECURITY;

-- RLS policies for auction_watchers
CREATE POLICY "Users can view their own watchlist"
  ON public.auction_watchers FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can add to their watchlist"
  ON public.auction_watchers FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove from their watchlist"
  ON public.auction_watchers FOR DELETE
  USING (auth.uid() = user_id);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_auctions_status ON public.auctions(status);
CREATE INDEX IF NOT EXISTS idx_auctions_end_time ON public.auctions(end_time);
CREATE INDEX IF NOT EXISTS idx_auctions_status_end_time ON public.auctions(status, end_time);
CREATE INDEX IF NOT EXISTS idx_bids_auction_id_created_at ON public.bids(auction_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_auction_watchers_user_id ON public.auction_watchers(user_id);
CREATE INDEX IF NOT EXISTS idx_auction_watchers_auction_id ON public.auction_watchers(auction_id);

-- Update RLS policies on auctions table
DROP POLICY IF EXISTS "Anyone can view auctions" ON public.auctions;
DROP POLICY IF EXISTS "Breeders can manage own auctions" ON public.auctions;

CREATE POLICY "Anyone can view auctions"
  ON public.auctions FOR SELECT
  USING (true);

CREATE POLICY "Sellers can create auctions"
  ON public.auctions FOR INSERT
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update their auctions"
  ON public.auctions FOR UPDATE
  USING (auth.uid() = seller_id);

-- Function to get auction details with animal and breeder info
CREATE OR REPLACE FUNCTION public.get_auction_details(auction_id_param UUID)
RETURNS JSON
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'auction', row_to_json(a.*),
    'animal', row_to_json(an.*),
    'seller', json_build_object(
      'id', p.id,
      'full_name', p.full_name,
      'profile_image_url', p.profile_image_url,
      'account_type', p.account_type
    ),
    'bid_count', (SELECT COUNT(*) FROM bids WHERE auction_id = a.id),
    'is_watching', EXISTS(SELECT 1 FROM auction_watchers WHERE auction_id = a.id AND user_id = auth.uid())
  ) INTO result
  FROM auctions a
  JOIN animals an ON a.animal_id = an.id
  JOIN profiles p ON a.seller_id = p.id
  WHERE a.id = auction_id_param;
  
  RETURN result;
END;
$$;

-- Function to get auction bid history
CREATE OR REPLACE FUNCTION public.get_auction_bid_history(auction_id_param UUID)
RETURNS JSON
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_agg(
    json_build_object(
      'id', b.id,
      'amount', b.amount,
      'created_at', b.created_at,
      'is_auto_bid', b.is_auto_bid,
      'bidder', json_build_object(
        'id', p.id,
        'full_name', p.full_name,
        'profile_image_url', p.profile_image_url
      )
    )
    ORDER BY b.created_at DESC
  ) INTO result
  FROM bids b
  JOIN profiles p ON b.bidder_id = p.id
  WHERE b.auction_id = auction_id_param
    AND b.status = 'active';
  
  RETURN COALESCE(result, '[]'::json);
END;
$$;

-- Function to place a bid with validation
CREATE OR REPLACE FUNCTION public.place_bid(
  auction_id_param UUID,
  bidder_id_param UUID,
  amount_param NUMERIC,
  auto_bid_limit_param NUMERIC DEFAULT NULL,
  is_auto_bid_param BOOLEAN DEFAULT false
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  auction_record RECORD;
  bid_id UUID;
  result JSON;
BEGIN
  -- Validate user is authenticated
  IF auth.uid() IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Authentication required');
  END IF;

  -- Validate user matches bidder_id
  IF auth.uid() != bidder_id_param THEN
    RETURN json_build_object('success', false, 'error', 'Invalid bidder');
  END IF;

  -- Get auction details with lock
  SELECT * INTO auction_record
  FROM auctions
  WHERE id = auction_id_param
  FOR UPDATE;

  -- Check if auction exists
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Auction not found');
  END IF;

  -- Check if auction is live
  IF auction_record.status != 'live' THEN
    RETURN json_build_object('success', false, 'error', 'Auction is not live');
  END IF;

  -- Check if auction has ended
  IF auction_record.end_time < now() THEN
    RETURN json_build_object('success', false, 'error', 'Auction has ended');
  END IF;

  -- Check if user is bidding on their own auction
  IF auction_record.seller_id = bidder_id_param THEN
    RETURN json_build_object('success', false, 'error', 'Cannot bid on your own auction');
  END IF;

  -- Validate bid amount
  IF amount_param < auction_record.current_bid + auction_record.bid_increment THEN
    RETURN json_build_object(
      'success', false, 
      'error', 'Bid must be at least ' || (auction_record.current_bid + auction_record.bid_increment)::TEXT
    );
  END IF;

  -- Insert bid
  INSERT INTO bids (auction_id, bidder_id, amount, auto_bid_limit, is_auto_bid, status)
  VALUES (auction_id_param, bidder_id_param, amount_param, auto_bid_limit_param, is_auto_bid_param, 'active')
  RETURNING id INTO bid_id;

  -- Update auction current_bid
  UPDATE auctions
  SET current_bid = amount_param,
      updated_at = now()
  WHERE id = auction_id_param;

  -- Return success
  result := json_build_object(
    'success', true,
    'bid_id', bid_id,
    'amount', amount_param,
    'current_bid', amount_param
  );

  RETURN result;
END;
$$;