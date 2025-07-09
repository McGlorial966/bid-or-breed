-- Create ratings and reviews system for trust & verification
CREATE TABLE public.ratings_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reviewer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reviewed_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  transaction_id UUID NULL, -- Optional link to specific transaction
  animal_id UUID NULL REFERENCES public.animals(id) ON DELETE SET NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_title TEXT NOT NULL,
  review_content TEXT NOT NULL,
  verified_purchase BOOLEAN DEFAULT false,
  is_anonymous BOOLEAN DEFAULT false,
  admin_approved BOOLEAN DEFAULT false,
  flagged_inappropriate BOOLEAN DEFAULT false,
  breeder_response TEXT NULL,
  breeder_response_date TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create user verification status tracking
CREATE TABLE public.user_verification_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  identity_verified BOOLEAN DEFAULT false,
  identity_verification_date TIMESTAMPTZ NULL,
  phone_verified BOOLEAN DEFAULT false,
  email_verified BOOLEAN DEFAULT false,
  business_verified BOOLEAN DEFAULT false,
  background_check_status TEXT DEFAULT 'pending' CHECK (background_check_status IN ('pending', 'approved', 'rejected', 'expired')),
  trust_score INTEGER DEFAULT 0 CHECK (trust_score >= 0 AND trust_score <= 100),
  verification_level TEXT DEFAULT 'none' CHECK (verification_level IN ('none', 'basic', 'intermediate', 'advanced', 'premium')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create complaints/disputes system
CREATE TABLE public.complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complainant_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  respondent_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  transaction_id UUID NULL,
  animal_id UUID NULL REFERENCES public.animals(id) ON DELETE SET NULL,
  complaint_type TEXT NOT NULL CHECK (complaint_type IN ('quality', 'fraud', 'communication', 'delivery', 'payment', 'other')),
  priority_level TEXT DEFAULT 'medium' CHECK (priority_level IN ('low', 'medium', 'high', 'urgent')),
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'closed', 'escalated')),
  assigned_admin_id UUID NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  resolution_notes TEXT NULL,
  evidence_files TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ NULL
);

-- Create admin action logs for accountability
CREATE TABLE public.admin_action_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  target_user_id UUID NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  target_table TEXT NULL,
  target_id UUID NULL,
  action_details JSONB NOT NULL,
  ip_address TEXT NULL,
  user_agent TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on all new tables
ALTER TABLE public.ratings_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_verification_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_action_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for ratings_reviews
CREATE POLICY "Users can view all approved reviews" ON public.ratings_reviews
  FOR SELECT USING (admin_approved = true);

CREATE POLICY "Users can create reviews for transactions they were part of" ON public.ratings_reviews
  FOR INSERT WITH CHECK (auth.uid() = reviewer_id);

CREATE POLICY "Users can update their own reviews" ON public.ratings_reviews
  FOR UPDATE USING (auth.uid() = reviewer_id);

CREATE POLICY "Reviewed users can respond to reviews" ON public.ratings_reviews
  FOR UPDATE USING (auth.uid() = reviewed_user_id AND breeder_response IS NULL);

CREATE POLICY "Admins can manage all reviews" ON public.ratings_reviews
  FOR ALL USING (EXISTS(SELECT 1 FROM profiles WHERE id = auth.uid() AND account_type = 'admin'));

-- RLS Policies for user_verification_status
CREATE POLICY "Users can view their own verification status" ON public.user_verification_status
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view basic verification info" ON public.user_verification_status
  FOR SELECT USING (true);

CREATE POLICY "System can insert verification status" ON public.user_verification_status
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can update verification status" ON public.user_verification_status
  FOR UPDATE USING (EXISTS(SELECT 1 FROM profiles WHERE id = auth.uid() AND account_type = 'admin'));

-- RLS Policies for complaints
CREATE POLICY "Users can view complaints they are involved in" ON public.complaints
  FOR SELECT USING (auth.uid() = complainant_id OR auth.uid() = respondent_id);

CREATE POLICY "Users can create complaints" ON public.complaints
  FOR INSERT WITH CHECK (auth.uid() = complainant_id);

CREATE POLICY "Respondents can update complaint responses" ON public.complaints
  FOR UPDATE USING (auth.uid() = respondent_id);

CREATE POLICY "Admins can view and manage all complaints" ON public.complaints
  FOR ALL USING (EXISTS(SELECT 1 FROM profiles WHERE id = auth.uid() AND account_type = 'admin'));

-- RLS Policies for admin_action_logs
CREATE POLICY "Admins can view admin action logs" ON public.admin_action_logs
  FOR SELECT USING (EXISTS(SELECT 1 FROM profiles WHERE id = auth.uid() AND account_type = 'admin'));

CREATE POLICY "System can insert admin action logs" ON public.admin_action_logs
  FOR INSERT WITH CHECK (true);

-- Create triggers for updating timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_ratings_reviews_updated_at
  BEFORE UPDATE ON public.ratings_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_verification_status_updated_at
  BEFORE UPDATE ON public.user_verification_status
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_complaints_updated_at
  BEFORE UPDATE ON public.complaints
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to calculate average rating for a user
CREATE OR REPLACE FUNCTION public.get_user_average_rating(user_id_param UUID)
RETURNS DECIMAL AS $$
BEGIN
  RETURN (
    SELECT COALESCE(AVG(rating::DECIMAL), 0)
    FROM public.ratings_reviews 
    WHERE reviewed_user_id = user_id_param 
    AND admin_approved = true
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Create function to get user review count
CREATE OR REPLACE FUNCTION public.get_user_review_count(user_id_param UUID)
RETURNS INTEGER AS $$
BEGIN
  RETURN (
    SELECT COUNT(*)::INTEGER
    FROM public.ratings_reviews 
    WHERE reviewed_user_id = user_id_param 
    AND admin_approved = true
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Create trigger to initialize user verification status when user profile is created
CREATE OR REPLACE FUNCTION public.handle_new_user_verification()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_verification_status (user_id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_user_profile_created_verification
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_verification();