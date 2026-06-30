
-- 1. Add columns
ALTER TABLE public.community_posts
  ADD COLUMN IF NOT EXISTS visibility text NOT NULL DEFAULT 'public',
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
  ADD COLUMN IF NOT EXISTS edited_at timestamptz;

ALTER TABLE public.community_posts
  DROP CONSTRAINT IF EXISTS community_posts_visibility_check;
ALTER TABLE public.community_posts
  ADD CONSTRAINT community_posts_visibility_check
  CHECK (visibility IN ('public','followers','private'));

CREATE INDEX IF NOT EXISTS idx_community_posts_deleted_at ON public.community_posts(deleted_at);
CREATE INDEX IF NOT EXISTS idx_community_posts_visibility ON public.community_posts(visibility);

-- 2. edited_at trigger
CREATE OR REPLACE FUNCTION public.mark_post_edited()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.content IS DISTINCT FROM OLD.content
     OR NEW.title IS DISTINCT FROM OLD.title
     OR NEW.tags IS DISTINCT FROM OLD.tags
     OR NEW.images IS DISTINCT FROM OLD.images
     OR NEW.visibility IS DISTINCT FROM OLD.visibility THEN
    NEW.edited_at := now();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_mark_post_edited ON public.community_posts;
CREATE TRIGGER trg_mark_post_edited
BEFORE UPDATE ON public.community_posts
FOR EACH ROW EXECUTE FUNCTION public.mark_post_edited();

-- 3. Helper: is viewer following author?
CREATE OR REPLACE FUNCTION public.is_following(_follower uuid, _following uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_follows
    WHERE follower_id = _follower AND following_id = _following
  );
$$;

-- 4. Rewrite SELECT policy with visibility/soft-delete rules
DROP POLICY IF EXISTS "Anyone can view published posts" ON public.community_posts;
DROP POLICY IF EXISTS "View posts by visibility" ON public.community_posts;
CREATE POLICY "View posts by visibility"
ON public.community_posts
FOR SELECT
USING (
  status = 'published'
  AND deleted_at IS NULL
  AND (
    visibility = 'public'
    OR auth.uid() = author_id
    OR (visibility = 'followers' AND auth.uid() IS NOT NULL AND public.is_following(auth.uid(), author_id))
    OR public.has_role(auth.uid(), 'admin'::app_role)
  )
);

-- 5. DELETE policy (soft delete done via UPDATE policy already; add hard-delete for author/admin too)
DROP POLICY IF EXISTS "Authors can delete their posts" ON public.community_posts;
CREATE POLICY "Authors can delete their posts"
ON public.community_posts
FOR DELETE
USING (auth.uid() = author_id OR public.has_role(auth.uid(), 'admin'::app_role));

-- 6. Comment delete policy: comment author, post author, or admin
DROP POLICY IF EXISTS "Delete own comments or as post author" ON public.community_comments;
CREATE POLICY "Delete own comments or as post author"
ON public.community_comments
FOR DELETE
USING (
  auth.uid() = author_id
  OR auth.uid() IN (SELECT author_id FROM public.community_posts WHERE id = post_id)
  OR public.has_role(auth.uid(), 'admin'::app_role)
);

-- 7. post_reports table
CREATE TABLE IF NOT EXISTS public.post_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  reporter_id uuid NOT NULL,
  reason text NOT NULL,
  details text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.post_reports TO authenticated;
GRANT ALL ON public.post_reports TO service_role;

ALTER TABLE public.post_reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can create reports" ON public.post_reports;
CREATE POLICY "Users can create reports"
ON public.post_reports FOR INSERT TO authenticated
WITH CHECK (auth.uid() = reporter_id);

DROP POLICY IF EXISTS "Reporters or admins can read" ON public.post_reports;
CREATE POLICY "Reporters or admins can read"
ON public.post_reports FOR SELECT TO authenticated
USING (auth.uid() = reporter_id OR public.has_role(auth.uid(), 'admin'::app_role));

-- 8. Update FYP to exclude deleted, respect visibility, boost on tag interest
CREATE OR REPLACE FUNCTION public.get_fyp_content(p_user_id uuid, p_limit integer DEFAULT 10, p_offset integer DEFAULT 0)
 RETURNS TABLE(id uuid, author_id uuid, author_name text, author_avatar text, author_type text, title text, content text, images text[], tags text[], video_url text, video_thumbnail text, video_duration integer, content_type text, likes_count integer, comments_count integer, shares_count integer, created_at timestamp with time zone)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
  top_interests AS (
    SELECT interest_category FROM public.user_interests
    WHERE user_id = p_user_id ORDER BY score DESC LIMIT 10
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
      public.get_author_affinity(p_user_id, p.author_id) AS affinity,
      COALESCE((SELECT COUNT(*) FROM top_interests ti WHERE ti.interest_category = ANY(p.tags)), 0) AS interest_overlap
    FROM public.community_posts p
    LEFT JOIN public.profiles pr ON pr.id = p.author_id
    WHERE p.status = 'published'
      AND p.deleted_at IS NULL
      AND p.author_id <> p_user_id
      AND p.id NOT IN (SELECT post_id FROM seen)
      AND p.created_at > now() - interval '30 days'
      AND (
        p.visibility = 'public'
        OR (p.visibility = 'followers' AND public.is_following(p_user_id, p.author_id))
      )
  ),
  scored AS (
    SELECT b.*,
      (b.avg_completion_rate * 1.5
       + b.avg_watch_seconds * 0.3
       + b.affinity * 2.0
       + b.interest_overlap * 8.0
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
$function$;
