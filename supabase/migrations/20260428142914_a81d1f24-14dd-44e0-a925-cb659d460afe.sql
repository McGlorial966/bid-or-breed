
-- 1. Add aggregate columns to community_posts
ALTER TABLE public.community_posts
  ADD COLUMN IF NOT EXISTS avg_completion_rate numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS avg_watch_seconds numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_watches integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_completes integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_skips integer NOT NULL DEFAULT 0;

-- 2. Trigger function: refresh post watch aggregates after a content_interactions insert
CREATE OR REPLACE FUNCTION public.refresh_post_watch_aggregates()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_avg_pct numeric;
  v_avg_secs numeric;
  v_watches int;
  v_completes int;
  v_skips int;
BEGIN
  -- Only react to post interactions that affect watch metrics
  IF NEW.content_type NOT IN ('post', 'video') THEN
    RETURN NEW;
  END IF;
  IF NEW.interaction_type NOT IN ('view', 'complete', 'skip') THEN
    RETURN NEW;
  END IF;

  SELECT
    COALESCE(AVG(watch_percentage) FILTER (WHERE watch_percentage IS NOT NULL), 0),
    COALESCE(AVG(watch_duration) FILTER (WHERE watch_duration IS NOT NULL), 0),
    COUNT(*) FILTER (WHERE interaction_type = 'view'),
    COUNT(*) FILTER (WHERE interaction_type = 'complete'),
    COUNT(*) FILTER (WHERE interaction_type = 'skip')
  INTO v_avg_pct, v_avg_secs, v_watches, v_completes, v_skips
  FROM content_interactions
  WHERE content_id = NEW.content_id
    AND interaction_type IN ('view', 'complete', 'skip');

  UPDATE community_posts
  SET avg_completion_rate = v_avg_pct,
      avg_watch_seconds = v_avg_secs,
      total_watches = v_watches,
      total_completes = v_completes,
      total_skips = v_skips
  WHERE id = NEW.content_id;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_refresh_post_watch_aggregates ON public.content_interactions;
CREATE TRIGGER trg_refresh_post_watch_aggregates
AFTER INSERT ON public.content_interactions
FOR EACH ROW
EXECUTE FUNCTION public.refresh_post_watch_aggregates();

-- 3. Author affinity helper
CREATE OR REPLACE FUNCTION public.get_author_affinity(p_user_id uuid, p_author_id uuid)
RETURNS numeric
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_score numeric := 0;
  v_follow_bonus numeric := 0;
BEGIN
  IF p_user_id IS NULL OR p_author_id IS NULL OR p_user_id = p_author_id THEN
    RETURN 0;
  END IF;

  -- Engagement on this author's posts in last 30 days
  SELECT COALESCE(SUM(
    CASE ci.interaction_type
      WHEN 'like'     THEN 5
      WHEN 'complete' THEN 4
      WHEN 'share'    THEN 10
      WHEN 'view'     THEN 1
      WHEN 'skip'     THEN -3
      ELSE 0
    END
  ), 0)
  INTO v_score
  FROM content_interactions ci
  JOIN community_posts cp ON cp.id = ci.content_id
  WHERE ci.user_id = p_user_id
    AND cp.author_id = p_author_id
    AND ci.created_at > now() - interval '30 days';

  -- Comments on this author's posts in last 30 days
  v_score := v_score + COALESCE((
    SELECT COUNT(*) * 6
    FROM community_comments cc
    JOIN community_posts cp ON cp.id = cc.post_id
    WHERE cc.author_id = p_user_id
      AND cp.author_id = p_author_id
      AND cc.created_at > now() - interval '30 days'
  ), 0);

  -- Follow bonus
  IF EXISTS (
    SELECT 1 FROM user_follows
    WHERE follower_id = p_user_id AND following_id = p_author_id
  ) THEN
    v_follow_bonus := 20;
  END IF;

  RETURN v_score + v_follow_bonus;
END;
$$;

-- 4. Rewrite get_fyp_content with multi-factor weighted scoring
CREATE OR REPLACE FUNCTION public.get_fyp_content(p_user_id uuid, p_limit integer DEFAULT 20, p_offset integer DEFAULT 0)
RETURNS TABLE(
  id uuid, author_id uuid, content text, title text, images text[], tags text[],
  video_url text, video_thumbnail text, video_duration integer, content_type text,
  likes_count integer, comments_count integer, shares_count integer,
  created_at timestamp with time zone,
  author_name text, author_avatar text, author_type text, fyp_score numeric
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  RETURN QUERY
  WITH decayed_interests AS (
    -- 14-day half-life decay on user_interests
    SELECT ui.interest_category,
           ui.score * exp(-EXTRACT(EPOCH FROM (now() - ui.updated_at)) / (14.0 * 86400.0)) AS decayed_score
    FROM user_interests ui
    WHERE ui.user_id = p_user_id
  ),
  recent_skipped_authors AS (
    -- Authors the user skipped in the last 7 days
    SELECT DISTINCT cp.author_id
    FROM content_interactions ci
    JOIN community_posts cp ON cp.id = ci.content_id
    WHERE ci.user_id = p_user_id
      AND ci.interaction_type = 'skip'
      AND ci.created_at > now() - interval '7 days'
  )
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
    COALESCE(cp.shares_count, 0) AS shares_count,
    cp.created_at,
    p.full_name AS author_name,
    p.profile_image_url AS author_avatar,
    p.account_type AS author_type,
    (
      -- Watch-time signals (the king)
      (COALESCE(cp.avg_completion_rate, 0) * 1.5)
      + (COALESCE(cp.avg_watch_seconds, 0) * 0.3)

      -- Author affinity
      + (public.get_author_affinity(p_user_id, cp.author_id) * 2.0)

      -- Decayed tag-interest match
      + COALESCE((
          SELECT SUM(di.decayed_score) * 2.5
          FROM decayed_interests di
          WHERE di.interest_category = ANY(cp.tags)
        ), 0)

      -- Engagement velocity per hour since posted
      + (
          (COALESCE(cp.likes_count, 0) + COALESCE(cp.comments_count, 0) * 2 + COALESCE(cp.shares_count, 0) * 5)
          / GREATEST(EXTRACT(EPOCH FROM (now() - cp.created_at)) / 3600.0, 1.0)
        ) * 1.0

      -- Smooth exponential recency decay (12h characteristic time)
      + 50 * exp(-EXTRACT(EPOCH FROM (now() - cp.created_at)) / (12.0 * 3600.0))

      -- Content type bonuses
      + CASE WHEN cp.content_type = 'video' THEN 30 ELSE 0 END
      + CASE WHEN p.account_type = 'breeder' AND p.verification_status = 'verified' THEN 20 ELSE 0 END

      -- Skip penalty
      - CASE WHEN cp.author_id IN (SELECT author_id FROM recent_skipped_authors) THEN 25 ELSE 0 END
    )::numeric AS fyp_score
  FROM community_posts cp
  LEFT JOIN profiles p ON cp.author_id = p.id
  WHERE cp.status = 'published'
  ORDER BY fyp_score DESC, cp.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$;

-- 5. Backfill aggregates for existing posts
WITH agg AS (
  SELECT
    content_id,
    COALESCE(AVG(watch_percentage) FILTER (WHERE watch_percentage IS NOT NULL), 0) AS avg_pct,
    COALESCE(AVG(watch_duration) FILTER (WHERE watch_duration IS NOT NULL), 0) AS avg_secs,
    COUNT(*) FILTER (WHERE interaction_type = 'view') AS watches,
    COUNT(*) FILTER (WHERE interaction_type = 'complete') AS completes,
    COUNT(*) FILTER (WHERE interaction_type = 'skip') AS skips
  FROM content_interactions
  WHERE content_type IN ('post', 'video')
    AND interaction_type IN ('view', 'complete', 'skip')
  GROUP BY content_id
)
UPDATE community_posts cp
SET avg_completion_rate = agg.avg_pct,
    avg_watch_seconds = agg.avg_secs,
    total_watches = agg.watches,
    total_completes = agg.completes,
    total_skips = agg.skips
FROM agg
WHERE cp.id = agg.content_id;

-- 6. Helpful index for skip lookups
CREATE INDEX IF NOT EXISTS idx_content_interactions_user_type_created
  ON public.content_interactions (user_id, interaction_type, created_at DESC);
