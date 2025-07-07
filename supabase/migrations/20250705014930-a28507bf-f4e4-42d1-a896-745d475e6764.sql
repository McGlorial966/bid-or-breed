
-- Create notifications table for user activity tracking
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'general', -- 'bid', 'message', 'auction', 'inquiry', 'general'
  is_read BOOLEAN NOT NULL DEFAULT false,
  related_id UUID, -- ID of related bid, auction, message, etc.
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create bids table for tracking individual bids
CREATE TABLE public.bids (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  auction_id UUID NOT NULL, -- References auction (not created yet, but will be)
  amount DECIMAL(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'active', -- 'active', 'closed', 'won', 'lost', 'outbid'
  placed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  closed_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create animals table for breeder listings
CREATE TABLE public.animals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  breeder_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  species TEXT NOT NULL, -- 'dog', 'cat', 'cow', 'horse', etc.
  breed TEXT NOT NULL,
  age_months INTEGER,
  gender TEXT, -- 'male', 'female'
  price DECIMAL(10,2),
  description TEXT,
  health_status TEXT,
  vaccination_status TEXT,
  registration_number TEXT,
  images TEXT[], -- Array of image URLs
  status TEXT NOT NULL DEFAULT 'available', -- 'available', 'sold', 'reserved', 'draft'
  views_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create inquiries table for buyer-breeder communications
CREATE TABLE public.inquiries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  breeder_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open', -- 'open', 'responded', 'closed'
  response TEXT,
  responded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create appointments table for scheduled visits
CREATE TABLE public.appointments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
  visitor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  breeder_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  scheduled_date TIMESTAMP WITH TIME ZONE NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  status TEXT NOT NULL DEFAULT 'scheduled', -- 'scheduled', 'confirmed', 'completed', 'cancelled'
  notes TEXT,
  visitor_notes TEXT,
  breeder_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create agreements table for tracking signed contracts
CREATE TABLE public.agreements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  agreement_type TEXT NOT NULL, -- 'animal_welfare', 'health_guarantee', 'return_policy'
  version TEXT NOT NULL DEFAULT '1.0',
  signed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  ip_address TEXT,
  user_agent TEXT,
  related_bid_id UUID REFERENCES public.bids(id),
  related_animal_id UUID REFERENCES public.animals(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add RLS policies for notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own notifications" 
  ON public.notifications 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert notifications" 
  ON public.notifications 
  FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Users can update their own notifications" 
  ON public.notifications 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Add RLS policies for bids
ALTER TABLE public.bids ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own bids" 
  ON public.bids 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own bids" 
  ON public.bids 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own bids" 
  ON public.bids 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Add RLS policies for animals
ALTER TABLE public.animals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view available animals" 
  ON public.animals 
  FOR SELECT 
  USING (status = 'available' OR auth.uid() = breeder_id);

CREATE POLICY "Breeders can create their own animals" 
  ON public.animals 
  FOR INSERT 
  WITH CHECK (auth.uid() = breeder_id);

CREATE POLICY "Breeders can update their own animals" 
  ON public.animals 
  FOR UPDATE 
  USING (auth.uid() = breeder_id);

-- Add RLS policies for inquiries
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own inquiries" 
  ON public.inquiries 
  FOR SELECT 
  USING (auth.uid() = buyer_id OR auth.uid() = breeder_id);

CREATE POLICY "Users can create inquiries" 
  ON public.inquiries 
  FOR INSERT 
  WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Breeders can respond to inquiries" 
  ON public.inquiries 
  FOR UPDATE 
  USING (auth.uid() = breeder_id);

-- Add RLS policies for appointments
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own appointments" 
  ON public.appointments 
  FOR SELECT 
  USING (auth.uid() = visitor_id OR auth.uid() = breeder_id);

CREATE POLICY "Users can create appointments" 
  ON public.appointments 
  FOR INSERT 
  WITH CHECK (auth.uid() = visitor_id);

CREATE POLICY "Participants can update appointments" 
  ON public.appointments 
  FOR UPDATE 
  USING (auth.uid() = visitor_id OR auth.uid() = breeder_id);

-- Add RLS policies for agreements
ALTER TABLE public.agreements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own agreements" 
  ON public.agreements 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can sign agreements" 
  ON public.agreements 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX idx_bids_user_id ON public.bids(user_id);
CREATE INDEX idx_bids_status ON public.bids(status);
CREATE INDEX idx_animals_breeder_id ON public.animals(breeder_id);
CREATE INDEX idx_animals_status ON public.animals(status);
CREATE INDEX idx_inquiries_buyer_id ON public.inquiries(buyer_id);
CREATE INDEX idx_inquiries_breeder_id ON public.inquiries(breeder_id);
CREATE INDEX idx_appointments_visitor_id ON public.appointments(visitor_id);
CREATE INDEX idx_appointments_breeder_id ON public.appointments(breeder_id);
CREATE INDEX idx_agreements_user_id ON public.agreements(user_id);
