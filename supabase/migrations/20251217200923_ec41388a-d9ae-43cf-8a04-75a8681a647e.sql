-- Add video support columns to community_posts
ALTER TABLE community_posts ADD COLUMN IF NOT EXISTS video_url TEXT;
ALTER TABLE community_posts ADD COLUMN IF NOT EXISTS video_thumbnail TEXT;
ALTER TABLE community_posts ADD COLUMN IF NOT EXISTS video_duration INTEGER;
ALTER TABLE community_posts ADD COLUMN IF NOT EXISTS content_type TEXT DEFAULT 'text';
ALTER TABLE community_posts ADD COLUMN IF NOT EXISTS shares_count INTEGER DEFAULT 0;

-- Create content interactions table for engagement tracking
CREATE TABLE IF NOT EXISTS content_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content_id UUID NOT NULL,
  content_type TEXT NOT NULL,
  interaction_type TEXT NOT NULL,
  watch_duration INTEGER,
  watch_percentage NUMERIC,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_content_interactions_user ON content_interactions(user_id);
CREATE INDEX IF NOT EXISTS idx_content_interactions_content ON content_interactions(content_id);
CREATE INDEX IF NOT EXISTS idx_content_interactions_type ON content_interactions(interaction_type);

-- Enable RLS on content_interactions
ALTER TABLE content_interactions ENABLE ROW LEVEL SECURITY;

-- RLS policies for content_interactions
CREATE POLICY "Users can insert their own interactions"
ON content_interactions FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own interactions"
ON content_interactions FOR SELECT
USING (auth.uid() = user_id);

-- Create user interests table for FYP personalization
CREATE TABLE IF NOT EXISTS user_interests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  interest_category TEXT NOT NULL,
  score NUMERIC DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, interest_category)
);

-- Enable RLS on user_interests
ALTER TABLE user_interests ENABLE ROW LEVEL SECURITY;

-- RLS policies for user_interests
CREATE POLICY "Users can manage their own interests"
ON user_interests FOR ALL
USING (auth.uid() = user_id);

-- Create video storage bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('feed-videos', 'feed-videos', true, 104857600)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for feed-videos bucket
CREATE POLICY "Anyone can view feed videos"
ON storage.objects FOR SELECT
USING (bucket_id = 'feed-videos');

CREATE POLICY "Authenticated users can upload videos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'feed-videos' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their own videos"
ON storage.objects FOR UPDATE
USING (bucket_id = 'feed-videos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own videos"
ON storage.objects FOR DELETE
USING (bucket_id = 'feed-videos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Create function to update user interests based on interactions
CREATE OR REPLACE FUNCTION public.update_user_interests_from_interaction()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  post_tags TEXT[];
  tag TEXT;
BEGIN
  -- Get tags from the post if it's a post interaction
  IF NEW.content_type = 'post' THEN
    SELECT tags INTO post_tags FROM community_posts WHERE id = NEW.content_id;
    
    IF post_tags IS NOT NULL THEN
      FOREACH tag IN ARRAY post_tags
      LOOP
        INSERT INTO user_interests (user_id, interest_category, score, updated_at)
        VALUES (NEW.user_id, tag, 
          CASE 
            WHEN NEW.interaction_type = 'like' THEN 5
            WHEN NEW.interaction_type = 'complete' THEN 3
            WHEN NEW.interaction_type = 'view' THEN 1
            WHEN NEW.interaction_type = 'share' THEN 10
            WHEN NEW.interaction_type = 'skip' THEN -2
            ELSE 0
          END,
          now()
        )
        ON CONFLICT (user_id, interest_category) 
        DO UPDATE SET 
          score = user_interests.score + EXCLUDED.score,
          updated_at = now();
      END LOOP;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger to update interests on new interactions
DROP TRIGGER IF EXISTS update_interests_on_interaction ON content_interactions;
CREATE TRIGGER update_interests_on_interaction
AFTER INSERT ON content_interactions
FOR EACH ROW
EXECUTE FUNCTION update_user_interests_from_interaction();

-- Create function to get FYP scored content
CREATE OR REPLACE FUNCTION public.get_fyp_content(
  p_user_id UUID,
  p_limit INTEGER DEFAULT 20,
  p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  author_id UUID,
  content TEXT,
  title TEXT,
  images TEXT[],
  tags TEXT[],
  video_url TEXT,
  video_thumbnail TEXT,
  video_duration INTEGER,
  content_type TEXT,
  likes_count INTEGER,
  comments_count INTEGER,
  shares_count INTEGER,
  created_at TIMESTAMPTZ,
  author_name TEXT,
  author_avatar TEXT,
  author_type TEXT,
  fyp_score NUMERIC
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    cp.id,
    cp.author_id,
    cp.content,
    cp.title,
    cp.images,
    cp.tags,
    cp.video_url,
    cp.video_thumbnail,
    cp.video_duration,
    cp.content_type,
    cp.likes_count,
    cp.comments_count,
    COALESCE(cp.shares_count, 0) as shares_count,
    cp.created_at,
    p.full_name as author_name,
    p.profile_image_url as author_avatar,
    p.account_type as author_type,
    (
      -- Base engagement score
      (COALESCE(cp.likes_count, 0) * 2) + 
      (COALESCE(cp.comments_count, 0) * 3) + 
      (COALESCE(cp.shares_count, 0) * 5) +
      -- Recency boost
      CASE 
        WHEN cp.created_at > NOW() - INTERVAL '1 hour' THEN 100
        WHEN cp.created_at > NOW() - INTERVAL '6 hours' THEN 50
        WHEN cp.created_at > NOW() - INTERVAL '24 hours' THEN 25
        ELSE 0
      END +
      -- Video content boost
      CASE WHEN cp.content_type = 'video' THEN 30 ELSE 0 END +
      -- User interest match boost
      COALESCE((
        SELECT SUM(ui.score) 
        FROM user_interests ui 
        WHERE ui.user_id = p_user_id 
        AND ui.interest_category = ANY(cp.tags)
      ), 0) * 2 +
      -- Verified breeder boost
      CASE WHEN p.account_type = 'breeder' AND p.verification_status = 'verified' THEN 20 ELSE 0 END
    )::NUMERIC as fyp_score
  FROM community_posts cp
  LEFT JOIN profiles p ON cp.author_id = p.id
  WHERE cp.status = 'published'
  ORDER BY fyp_score DESC, cp.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$;