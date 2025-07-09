
-- Phase 2: Escrow Payment System
CREATE TABLE public.escrow_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID UNIQUE NOT NULL DEFAULT gen_random_uuid(),
  buyer_id UUID NOT NULL,
  seller_id UUID NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  commission_amount DECIMAL(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'funded', 'in_transit', 'delivered', 'released', 'disputed', 'refunded')),
  item_type TEXT NOT NULL DEFAULT 'animal_sale',
  item_id UUID NULL,
  funded_at TIMESTAMP WITH TIME ZONE NULL,
  delivery_expected_at TIMESTAMP WITH TIME ZONE NULL,
  delivery_confirmed_at TIMESTAMP WITH TIME ZONE NULL,
  auto_release_at TIMESTAMP WITH TIME ZONE NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.escrow_confirmations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  escrow_id UUID NOT NULL REFERENCES public.escrow_accounts(id) ON DELETE CASCADE,
  confirmation_type TEXT NOT NULL CHECK (confirmation_type IN ('buyer_confirmation', 'seller_proof', 'tracking_update', 'admin_override')),
  confirmation_message TEXT NOT NULL,
  proof_data JSONB NULL,
  confirmed_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Phase 3: Bidding/Auction System
CREATE TABLE public.auctions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL,
  starting_price DECIMAL(10,2) NOT NULL,
  reserve_price DECIMAL(10,2) NULL,
  current_bid DECIMAL(10,2) NOT NULL DEFAULT 0,
  bid_increment DECIMAL(10,2) NOT NULL DEFAULT 10.00,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'active', 'ended', 'cancelled')),
  winner_id UUID NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.bids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id UUID NOT NULL REFERENCES public.auctions(id) ON DELETE CASCADE,
  bidder_id UUID NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  auto_bid_limit DECIMAL(10,2) NULL,
  is_auto_bid BOOLEAN DEFAULT false,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'outbid', 'winning', 'won', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Phase 3: Digital Pet Passport System
CREATE TABLE public.digital_pet_passports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
  passport_number TEXT UNIQUE NOT NULL DEFAULT ('PET-' || EXTRACT(YEAR FROM now()) || '-' || LPAD(EXTRACT(DOY FROM now())::TEXT, 3, '0') || '-' || LPAD((EXTRACT(EPOCH FROM now()) % 86400)::INTEGER::TEXT, 5, '0')),
  current_owner_id UUID NOT NULL,
  birth_date DATE NULL,
  microchip_number TEXT NULL,
  breed_registry_number TEXT NULL,
  genetic_lineage JSONB NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.pet_ownership_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  passport_id UUID NOT NULL REFERENCES public.digital_pet_passports(id) ON DELETE CASCADE,
  previous_owner_id UUID NULL,
  new_owner_id UUID NOT NULL,
  transfer_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  transfer_reason TEXT NULL,
  sale_price DECIMAL(10,2) NULL,
  verified_transfer BOOLEAN DEFAULT false
);

CREATE TABLE public.pet_health_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  passport_id UUID NOT NULL REFERENCES public.digital_pet_passports(id) ON DELETE CASCADE,
  record_type TEXT NOT NULL CHECK (record_type IN ('vaccination', 'health_check', 'treatment', 'surgery', 'breeding_record')),
  record_date DATE NOT NULL,
  veterinarian_name TEXT NULL,
  clinic_name TEXT NULL,
  description TEXT NOT NULL,
  attachments TEXT[] NULL,
  verified_by_vet BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Phase 3: Community Features
CREATE TABLE public.community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('general', 'breeding_tips', 'health_advice', 'training', 'marketplace', 'events')),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  images TEXT[] NULL,
  tags TEXT[] NULL,
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  is_pinned BOOLEAN DEFAULT false,
  is_featured BOOLEAN DEFAULT false,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived', 'removed')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.community_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL,
  parent_comment_id UUID NULL REFERENCES public.community_comments(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.community_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  target_type TEXT NOT NULL CHECK (target_type IN ('post', 'comment')),
  target_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, target_type, target_id)
);

CREATE TABLE public.breeding_forums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  breed_focus TEXT NULL,
  moderator_ids UUID[] NULL,
  member_count INTEGER DEFAULT 0,
  post_count INTEGER DEFAULT 0,
  is_private BOOLEAN DEFAULT false,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.forum_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  forum_id UUID NOT NULL REFERENCES public.breeding_forums(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'moderator', 'admin')),
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(forum_id, user_id)
);

-- Triggers for updated_at
CREATE TRIGGER update_escrow_accounts_updated_at
  BEFORE UPDATE ON public.escrow_accounts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_auctions_updated_at
  BEFORE UPDATE ON public.auctions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_digital_pet_passports_updated_at
  BEFORE UPDATE ON public.digital_pet_passports
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_community_posts_updated_at
  BEFORE UPDATE ON public.community_posts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_community_comments_updated_at
  BEFORE UPDATE ON public.community_comments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE public.escrow_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.escrow_confirmations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auctions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.digital_pet_passports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pet_ownership_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pet_health_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.breeding_forums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_memberships ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Escrow System
CREATE POLICY "Users can view escrow accounts they are involved in"
  ON public.escrow_accounts FOR SELECT
  USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "System can create escrow accounts"
  ON public.escrow_accounts FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update escrow status"
  ON public.escrow_accounts FOR UPDATE
  USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Users can add confirmations to their escrow"
  ON public.escrow_confirmations FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.escrow_accounts 
    WHERE id = escrow_id AND (buyer_id = auth.uid() OR seller_id = auth.uid())
  ));

CREATE POLICY "Users can view confirmations for their escrow"
  ON public.escrow_confirmations FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.escrow_accounts 
    WHERE id = escrow_id AND (buyer_id = auth.uid() OR seller_id = auth.uid())
  ));

-- RLS Policies for Auction System
CREATE POLICY "Anyone can view active auctions"
  ON public.auctions FOR SELECT
  USING (status IN ('scheduled', 'active'));

CREATE POLICY "Sellers can manage their auctions"
  ON public.auctions FOR ALL
  USING (auth.uid() = seller_id);

CREATE POLICY "Users can place bids"
  ON public.bids FOR INSERT
  WITH CHECK (auth.uid() = bidder_id);

CREATE POLICY "Users can view all bids"
  ON public.bids FOR SELECT
  USING (true);

-- RLS Policies for Digital Pet Passport
CREATE POLICY "Anyone can view pet passports"
  ON public.digital_pet_passports FOR SELECT
  USING (true);

CREATE POLICY "Current owners can update pet passports"
  ON public.digital_pet_passports FOR UPDATE
  USING (auth.uid() = current_owner_id);

CREATE POLICY "System can create pet passports"
  ON public.digital_pet_passports FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can view ownership history"
  ON public.pet_ownership_history FOR SELECT
  USING (true);

CREATE POLICY "Owners can add ownership records"
  ON public.pet_ownership_history FOR INSERT
  WITH CHECK (auth.uid() = new_owner_id OR auth.uid() = previous_owner_id);

CREATE POLICY "Pet owners can add health records"
  ON public.pet_health_records FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.digital_pet_passports 
    WHERE id = passport_id AND current_owner_id = auth.uid()
  ));

CREATE POLICY "Anyone can view health records"
  ON public.pet_health_records FOR SELECT
  USING (true);

-- RLS Policies for Community Features
CREATE POLICY "Anyone can view published posts"
  ON public.community_posts FOR SELECT
  USING (status = 'published');

CREATE POLICY "Users can create posts"
  ON public.community_posts FOR INSERT
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can update their posts"
  ON public.community_posts FOR UPDATE
  USING (auth.uid() = author_id);

CREATE POLICY "Anyone can view comments"
  ON public.community_comments FOR SELECT
  USING (true);

CREATE POLICY "Users can create comments"
  ON public.community_comments FOR INSERT
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can update their comments"
  ON public.community_comments FOR UPDATE
  USING (auth.uid() = author_id);

CREATE POLICY "Users can manage their likes"
  ON public.community_likes FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view public forums"
  ON public.breeding_forums FOR SELECT
  USING (is_private = false OR EXISTS (
    SELECT 1 FROM public.forum_memberships 
    WHERE forum_id = breeding_forums.id AND user_id = auth.uid()
  ));

CREATE POLICY "Users can create forums"
  ON public.breeding_forums FOR INSERT
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Forum creators and moderators can update forums"
  ON public.breeding_forums FOR UPDATE
  USING (auth.uid() = created_by OR auth.uid() = ANY(moderator_ids));

CREATE POLICY "Users can join forums"
  ON public.forum_memberships FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view forum memberships"
  ON public.forum_memberships FOR SELECT
  USING (true);
