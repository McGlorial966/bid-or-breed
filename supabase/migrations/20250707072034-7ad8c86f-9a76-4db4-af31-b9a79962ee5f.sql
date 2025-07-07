
-- Create missing tables for subscription management
CREATE TABLE public.subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'inactive',
  amount DECIMAL(10,2) DEFAULT 100.00,
  currency TEXT DEFAULT 'USD',
  subscription_type TEXT DEFAULT 'bidder_monthly',
  paypal_transaction_id TEXT,
  next_billing_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create agreements table for trust & safety
CREATE TABLE public.agreements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  agreement_type TEXT NOT NULL,
  version TEXT NOT NULL,
  accepted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ip_address TEXT,
  user_agent TEXT
);

-- Create chat system tables
CREATE TABLE public.chat_rooms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT,
  room_type TEXT CHECK (room_type IN ('private', 'group')) DEFAULT 'private',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.chat_participants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES public.chat_rooms(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE,
  UNIQUE(room_id, user_id)
);

CREATE TABLE public.chat_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES public.chat_rooms(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  message_type TEXT DEFAULT 'text',
  is_deleted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add missing columns to appointments table
ALTER TABLE public.appointments 
ADD COLUMN visitor_notes TEXT,
ADD COLUMN breeder_notes TEXT;

-- Enable RLS on new tables
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agreements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for subscriptions
CREATE POLICY "Users can view their own subscriptions" ON public.subscriptions FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can update their own subscriptions" ON public.subscriptions FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "System can insert/update subscriptions" ON public.subscriptions FOR INSERT WITH CHECK (true);

-- RLS Policies for agreements
CREATE POLICY "Users can view their own agreements" ON public.agreements FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can create agreements" ON public.agreements FOR INSERT WITH CHECK (user_id = auth.uid());

-- RLS Policies for chat_rooms
CREATE POLICY "Users can view rooms they participate in" ON public.chat_rooms FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.chat_participants 
    WHERE room_id = chat_rooms.id AND user_id = auth.uid() AND is_active = TRUE
  )
);

-- RLS Policies for chat_participants
CREATE POLICY "Users can view participants in their rooms" ON public.chat_participants FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.chat_participants cp 
    WHERE cp.room_id = chat_participants.room_id AND cp.user_id = auth.uid() AND cp.is_active = TRUE
  )
);
CREATE POLICY "Users can create chat participants" ON public.chat_participants FOR INSERT WITH CHECK (user_id = auth.uid());

-- RLS Policies for chat_messages
CREATE POLICY "Users can view messages in their rooms" ON public.chat_messages FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.chat_participants 
    WHERE room_id = chat_messages.room_id AND user_id = auth.uid() AND is_active = TRUE
  )
);
CREATE POLICY "Users can send messages to their rooms" ON public.chat_messages FOR INSERT WITH CHECK (
  sender_id = auth.uid() AND EXISTS (
    SELECT 1 FROM public.chat_participants 
    WHERE room_id = chat_messages.room_id AND user_id = auth.uid() AND is_active = TRUE
  )
);
