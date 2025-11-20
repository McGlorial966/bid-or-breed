-- Create storage bucket for community post images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'community-posts',
  'community-posts',
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
) ON CONFLICT (id) DO NOTHING;

-- RLS Policies for community-posts bucket
CREATE POLICY "Anyone can view community post images"
ON storage.objects FOR SELECT
USING (bucket_id = 'community-posts');

CREATE POLICY "Authenticated users can upload community post images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'community-posts' 
  AND auth.uid() IS NOT NULL
);

CREATE POLICY "Users can update their own community post images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'community-posts' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own community post images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'community-posts' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Add is_liked helper column for community_likes (for easier querying)
CREATE INDEX IF NOT EXISTS idx_community_likes_user_target 
ON community_likes(user_id, target_id, target_type);

-- Create a function to check if a post is liked by a user
CREATE OR REPLACE FUNCTION public.is_post_liked(post_id_param uuid, user_id_param uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM community_likes
    WHERE target_id = post_id_param
    AND target_type = 'post'
    AND user_id = user_id_param
  );
END;
$$;