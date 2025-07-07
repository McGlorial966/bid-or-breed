
-- Create user wallets table for digital wallet system
CREATE TABLE public.user_wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  balance DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  currency TEXT NOT NULL DEFAULT 'USD',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Create wallet transactions table
CREATE TABLE public.wallet_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id UUID REFERENCES public.user_wallets(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('deposit', 'withdrawal', 'purchase', 'reward', 'refund')),
  amount DECIMAL(10,2) NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'cancelled')),
  stripe_payment_intent_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ
);

-- Create user rewards table for gamification
CREATE TABLE public.user_rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  points INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  experience_points INTEGER NOT NULL DEFAULT 0,
  total_earned_points INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Create achievements table
CREATE TABLE public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  category TEXT NOT NULL,
  points_reward INTEGER NOT NULL DEFAULT 0,
  requirements JSONB NOT NULL,
  rarity TEXT NOT NULL DEFAULT 'common' CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create user achievements table
CREATE TABLE public.user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  achievement_id UUID REFERENCES public.achievements(id) ON DELETE CASCADE NOT NULL,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, achievement_id)
);

-- Create image searches table for picture search feature
CREATE TABLE public.image_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  image_url TEXT NOT NULL,
  search_query TEXT,
  search_results JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on all new tables
ALTER TABLE public.user_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.image_searches ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user wallets
CREATE POLICY "Users can view their own wallet" ON public.user_wallets
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can update their own wallet" ON public.user_wallets
  FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "System can insert wallets" ON public.user_wallets
  FOR INSERT WITH CHECK (true);

-- Create RLS policies for wallet transactions
CREATE POLICY "Users can view their own transactions" ON public.wallet_transactions
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "System can insert transactions" ON public.wallet_transactions
  FOR INSERT WITH CHECK (true);
CREATE POLICY "System can update transactions" ON public.wallet_transactions
  FOR UPDATE USING (true);

-- Create RLS policies for user rewards
CREATE POLICY "Users can view their own rewards" ON public.user_rewards
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can update their own rewards" ON public.user_rewards
  FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "System can insert rewards" ON public.user_rewards
  FOR INSERT WITH CHECK (true);

-- Create RLS policies for achievements
CREATE POLICY "Anyone can view achievements" ON public.achievements
  FOR SELECT USING (true);

-- Create RLS policies for user achievements
CREATE POLICY "Users can view their own achievements" ON public.user_achievements
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "System can insert achievements" ON public.user_achievements
  FOR INSERT WITH CHECK (true);

-- Create RLS policies for image searches
CREATE POLICY "Users can view their own searches" ON public.image_searches
  FOR SELECT USING (user_id = auth.uid() OR user_id IS NULL);
CREATE POLICY "Users can insert their own searches" ON public.image_searches
  FOR INSERT WITH CHECK (user_id = auth.uid() OR user_id IS NULL);

-- Insert some default achievements
INSERT INTO public.achievements (name, description, icon, category, points_reward, requirements, rarity) VALUES
('Welcome Aboard', 'Complete your profile setup', '🎉', 'onboarding', 100, '{"action": "profile_complete"}', 'common'),
('First Post', 'Share your first community post', '📝', 'community', 50, '{"action": "first_post"}', 'common'),
('Photo Lover', 'Upload 10 photos to your profile', '📸', 'content', 200, '{"action": "upload_photos", "count": 10}', 'rare'),
('Social Butterfly', 'Get 100 likes on your posts', '🦋', 'social', 300, '{"action": "likes_received", "count": 100}', 'rare'),
('Big Spender', 'Make a purchase over $100', '💰', 'commerce', 500, '{"action": "purchase", "amount": 100}', 'epic');

-- Create function to initialize user wallet and rewards
CREATE OR REPLACE FUNCTION public.initialize_user_gamification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- Create wallet for new user
  INSERT INTO public.user_wallets (user_id, balance)
  VALUES (NEW.id, 0.00);
  
  -- Create rewards profile for new user
  INSERT INTO public.user_rewards (user_id, points, level, experience_points)
  VALUES (NEW.id, 0, 1, 0);
  
  RETURN NEW;
END;
$$;

-- Create trigger to initialize gamification for new users
CREATE TRIGGER on_auth_user_created_gamification
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.initialize_user_gamification();
