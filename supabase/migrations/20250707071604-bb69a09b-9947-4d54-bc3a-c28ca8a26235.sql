
-- Create missing tables that the components are trying to access

-- Image searches table for picture search functionality
CREATE TABLE public.image_searches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  image_url TEXT NOT NULL,
  search_query TEXT,
  search_results JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User rewards table for gamification
CREATE TABLE public.user_rewards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
  points INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  experience_points INTEGER DEFAULT 0,
  total_earned_points INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Achievements table
CREATE TABLE public.achievements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  category TEXT NOT NULL,
  points_reward INTEGER DEFAULT 0,
  requirements JSONB NOT NULL,
  rarity TEXT CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')) DEFAULT 'common',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User achievements table (junction table)
CREATE TABLE public.user_achievements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  achievement_id UUID REFERENCES public.achievements(id) ON DELETE CASCADE NOT NULL,
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, achievement_id)
);

-- Enable RLS on all new tables
ALTER TABLE public.image_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;

-- RLS Policies for image_searches
CREATE POLICY "Users can view their own searches" ON public.image_searches FOR SELECT USING (user_id = auth.uid() OR user_id IS NULL);
CREATE POLICY "Users can insert their own searches" ON public.image_searches FOR INSERT WITH CHECK (user_id = auth.uid() OR user_id IS NULL);

-- RLS Policies for user_rewards
CREATE POLICY "Users can view their own rewards" ON public.user_rewards FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can update their own rewards" ON public.user_rewards FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "System can insert rewards" ON public.user_rewards FOR INSERT WITH CHECK (true);

-- RLS Policies for achievements
CREATE POLICY "Anyone can view achievements" ON public.achievements FOR SELECT USING (true);

-- RLS Policies for user_achievements
CREATE POLICY "Users can view their own achievements" ON public.user_achievements FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "System can insert achievements" ON public.user_achievements FOR INSERT WITH CHECK (true);

-- Insert some default achievements
INSERT INTO public.achievements (name, description, icon, category, points_reward, requirements, rarity) VALUES
('Welcome Aboard', 'Complete your profile setup', '🎉', 'onboarding', 100, '{"action": "profile_complete"}', 'common'),
('First Post', 'Share your first community post', '📝', 'community', 50, '{"action": "first_post"}', 'common'),
('Photo Lover', 'Upload 10 photos to your profile', '📸', 'content', 200, '{"action": "upload_photos", "count": 10}', 'rare'),
('Social Butterfly', 'Get 100 likes on your posts', '🦋', 'social', 300, '{"action": "likes_received", "count": 100}', 'rare'),
('Big Spender', 'Make a purchase over $100', '💰', 'commerce', 500, '{"action": "purchase", "amount": 100}', 'epic');

-- Update the user creation trigger to also initialize rewards
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert profile
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.email
  );
  
  -- Initialize user rewards
  INSERT INTO public.user_rewards (user_id, points, level, experience_points, total_earned_points)
  VALUES (NEW.id, 0, 1, 0, 0);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
