
CREATE TABLE IF NOT EXISTS public.seen_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  post_id uuid NOT NULL,
  seen_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id, post_id)
);

CREATE INDEX IF NOT EXISTS idx_seen_posts_user_seen ON public.seen_posts(user_id, seen_at DESC);

ALTER TABLE public.seen_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own seen posts" ON public.seen_posts;
DROP POLICY IF EXISTS "Users can insert their own seen posts" ON public.seen_posts;
DROP POLICY IF EXISTS "Users can delete their own seen posts" ON public.seen_posts;

CREATE POLICY "Users can view their own seen posts"
ON public.seen_posts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own seen posts"
ON public.seen_posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own seen posts"
ON public.seen_posts FOR DELETE USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.cleanup_old_seen_posts()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM public.seen_posts WHERE seen_at < now() - interval '14 days';
$$;

DROP FUNCTION IF EXISTS public.get_fyp_content(uuid, integer, integer);

CREATE OR REPLACE FUNCTION public.get_fyp_content(
  p_user_id uuid,
  p_limit integer DEFAULT 10,
  p_offset integer DEFAULT 0
)
RETURNS TABLE (
  id uuid,
  author_id uuid,
  author_name text,
  author_avatar text,
  author_type text,
  title text,
  content text,
  images text[],
  tags text[],
  video_url text,
  video_thumbnail text,
  video_duration integer,
  content_type text,
  likes_count integer,
  comments_count integer,
  shares_count integer,
  created_at timestamp with time zone
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_personalized_count integer := GREATEST(1, (p_limit * 0.6)::int);
  v_fresh_count integer := GREATEST(1, (p_limit * 0.25)::int);
  v_explore_count integer := GREATEST(1, p_limit - v_personalized_count - v_fresh_count);
BEGIN
  RETURN QUERY
  WITH seen AS (
    SELECT sp.post_id FROM public.seen_posts sp
    WHERE sp.user_id = p_user_id AND sp.seen_at > now() - interval '7 days'
  ),
  base AS (
    SELECT
      p.id, p.author_id, pr.full_name AS author_name, pr.profile_image_url AS author_avatar,
      pr.account_type AS author_type, p.title, p.content, p.images, p.tags,
      p.video_url, p.video_thumbnail, p.video_duration, p.content_type,
      p.likes_count, p.comments_count, p.shares_count, p.created_at,
      COALESCE(p.avg_completion_rate, 0) AS avg_completion_rate,
      COALESCE(p.avg_watch_seconds, 0) AS avg_watch_seconds,
      EXTRACT(EPOCH FROM (now() - p.created_at)) / 3600.0 AS hours_old,
      public.get_author_affinity(p_user_id, p.author_id) AS affinity
    FROM public.community_posts p
    LEFT JOIN public.profiles pr ON pr.id = p.author_id
    WHERE p.status = 'published'
      AND p.author_id <> p_user_id
      AND p.id NOT IN (SELECT post_id FROM seen)
      AND p.created_at > now() - interval '30 days'
  ),
  scored AS (
    SELECT b.*,
      (b.avg_completion_rate * 1.5
       + b.avg_watch_seconds * 0.3
       + b.affinity * 2.0
       + ((b.likes_count + 2*b.comments_count + 5*b.shares_count)::numeric / GREATEST(b.hours_old, 1))
       + (50 * EXP(-b.hours_old / 12.0))
       + CASE WHEN b.video_url IS NOT NULL THEN 30 ELSE 0 END
      ) AS score
    FROM base b
  ),
  personalized AS (
    SELECT * FROM (
      SELECT s.*, ROW_NUMBER() OVER (PARTITION BY s.author_id ORDER BY s.score DESC) AS author_rank
      FROM scored s
    ) r
    WHERE author_rank <= 2
    ORDER BY score DESC
    LIMIT v_personalized_count OFFSET p_offset
  ),
  fresh AS (
    SELECT * FROM (
      SELECT s.*, ROW_NUMBER() OVER (PARTITION BY s.author_id ORDER BY s.created_at DESC) AS author_rank
      FROM scored s
      WHERE s.id NOT IN (SELECT p.id FROM personalized p)
    ) r
    WHERE author_rank <= 1
    ORDER BY created_at DESC
    LIMIT v_fresh_count
  ),
  exploration AS (
    SELECT s.*, 0::bigint AS author_rank FROM scored s
    WHERE s.id NOT IN (SELECT p.id FROM personalized p)
      AND s.id NOT IN (SELECT f.id FROM fresh f)
      AND s.affinity < 5
    ORDER BY random()
    LIMIT v_explore_count
  ),
  combined AS (
    SELECT id, author_id, author_name, author_avatar, author_type, title, content,
           images, tags, video_url, video_thumbnail, video_duration, content_type,
           likes_count, comments_count, shares_count, created_at FROM personalized
    UNION ALL
    SELECT id, author_id, author_name, author_avatar, author_type, title, content,
           images, tags, video_url, video_thumbnail, video_duration, content_type,
           likes_count, comments_count, shares_count, created_at FROM fresh
    UNION ALL
    SELECT id, author_id, author_name, author_avatar, author_type, title, content,
           images, tags, video_url, video_thumbnail, video_duration, content_type,
           likes_count, comments_count, shares_count, created_at FROM exploration
  )
  SELECT c.id, c.author_id, c.author_name, c.author_avatar, c.author_type,
         c.title, c.content, c.images, c.tags,
         c.video_url, c.video_thumbnail, c.video_duration, c.content_type,
         c.likes_count, c.comments_count, c.shares_count, c.created_at
  FROM combined c
  ORDER BY random();
END;
$$;
