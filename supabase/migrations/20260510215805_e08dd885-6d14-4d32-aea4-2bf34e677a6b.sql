
-- 1. Add is_suspicious flag to content_interactions
ALTER TABLE public.content_interactions
  ADD COLUMN IF NOT EXISTS is_suspicious boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS suspicious_reason text;

CREATE INDEX IF NOT EXISTS idx_content_interactions_user_created
  ON public.content_interactions (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_content_interactions_user_content_type_created
  ON public.content_interactions (user_id, content_id, interaction_type, created_at DESC);

-- 2. Suspicious interactions log
CREATE TABLE IF NOT EXISTS public.suspicious_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  content_id uuid,
  content_type text,
  interaction_type text,
  reason text NOT NULL,
  details jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.suspicious_interactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view suspicious interactions" ON public.suspicious_interactions;
CREATE POLICY "Admins can view suspicious interactions"
  ON public.suspicious_interactions FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND account_type = 'admin'));

DROP POLICY IF EXISTS "System can insert suspicious interactions" ON public.suspicious_interactions;
CREATE POLICY "System can insert suspicious interactions"
  ON public.suspicious_interactions FOR INSERT
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_suspicious_user_created
  ON public.suspicious_interactions (user_id, created_at DESC);

-- 3. Validation trigger
CREATE OR REPLACE FUNCTION public.validate_content_interaction()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_recent_dup_count int;
  v_hour_count int;
  v_day_count int;
  v_velocity_completes int;
  v_post_author uuid;
  v_reason text := NULL;
BEGIN
  -- Only validate post/video interactions; pass through others
  IF NEW.content_type NOT IN ('post','video') THEN
    RETURN NEW;
  END IF;

  -- Self-interaction check (allow row, but mark suspicious so aggregates skip it)
  SELECT author_id INTO v_post_author
  FROM public.community_posts
  WHERE id = NEW.content_id;

  IF v_post_author IS NOT NULL AND v_post_author = NEW.user_id THEN
    NEW.is_suspicious := true;
    NEW.suspicious_reason := 'self_interaction';
    INSERT INTO public.suspicious_interactions(user_id, content_id, content_type, interaction_type, reason)
    VALUES (NEW.user_id, NEW.content_id, NEW.content_type, NEW.interaction_type, 'self_interaction');
    RETURN NEW;
  END IF;

  -- Watch-sanity rules for view/skip/complete
  IF NEW.interaction_type = 'view' THEN
    IF COALESCE(NEW.watch_duration,0) < 2 OR COALESCE(NEW.watch_percentage,0) < 10 THEN
      v_reason := 'view_below_threshold';
    END IF;
  ELSIF NEW.interaction_type = 'complete' THEN
    IF COALESCE(NEW.watch_percentage,0) < 80 THEN
      v_reason := 'complete_below_threshold';
    END IF;
  ELSIF NEW.interaction_type = 'skip' THEN
    IF COALESCE(NEW.watch_duration,0) < 1 OR COALESCE(NEW.watch_percentage,100) >= 60 THEN
      v_reason := 'invalid_skip';
    END IF;
  END IF;

  IF v_reason IS NOT NULL THEN
    INSERT INTO public.suspicious_interactions(user_id, content_id, content_type, interaction_type, reason,
      details)
    VALUES (NEW.user_id, NEW.content_id, NEW.content_type, NEW.interaction_type, v_reason,
      jsonb_build_object('watch_duration', NEW.watch_duration, 'watch_percentage', NEW.watch_percentage));
    RETURN NULL; -- drop
  END IF;

  -- Per-post cooldown: same user, same post+type within 5 seconds
  IF NEW.interaction_type IN ('view','skip','complete') THEN
    SELECT count(*) INTO v_recent_dup_count
    FROM public.content_interactions
    WHERE user_id = NEW.user_id
      AND content_id = NEW.content_id
      AND interaction_type = NEW.interaction_type
      AND created_at > now() - interval '5 seconds';

    IF v_recent_dup_count > 0 THEN
      INSERT INTO public.suspicious_interactions(user_id, content_id, content_type, interaction_type, reason)
      VALUES (NEW.user_id, NEW.content_id, NEW.content_type, NEW.interaction_type, 'duplicate_within_cooldown');
      RETURN NULL;
    END IF;
  END IF;

  -- Burst caps for view+skip
  IF NEW.interaction_type IN ('view','skip') THEN
    SELECT count(*) INTO v_hour_count
    FROM public.content_interactions
    WHERE user_id = NEW.user_id
      AND interaction_type IN ('view','skip')
      AND created_at > now() - interval '1 hour';

    IF v_hour_count >= 200 THEN
      INSERT INTO public.suspicious_interactions(user_id, content_id, content_type, interaction_type, reason,
        details)
      VALUES (NEW.user_id, NEW.content_id, NEW.content_type, NEW.interaction_type, 'hourly_cap_exceeded',
        jsonb_build_object('count', v_hour_count));
      RETURN NULL;
    END IF;

    SELECT count(*) INTO v_day_count
    FROM public.content_interactions
    WHERE user_id = NEW.user_id
      AND interaction_type IN ('view','skip')
      AND created_at > now() - interval '1 day';

    IF v_day_count >= 1000 THEN
      INSERT INTO public.suspicious_interactions(user_id, content_id, content_type, interaction_type, reason,
        details)
      VALUES (NEW.user_id, NEW.content_id, NEW.content_type, NEW.interaction_type, 'daily_cap_exceeded',
        jsonb_build_object('count', v_day_count));
      RETURN NULL;
    END IF;
  END IF;

  -- Velocity heuristic for completes (bot-like burst)
  IF NEW.interaction_type = 'complete' THEN
    SELECT count(*) INTO v_velocity_completes
    FROM public.content_interactions
    WHERE user_id = NEW.user_id
      AND interaction_type = 'complete'
      AND created_at > now() - interval '60 seconds';

    IF v_velocity_completes >= 20 THEN
      INSERT INTO public.suspicious_interactions(user_id, content_id, content_type, interaction_type, reason,
        details)
      VALUES (NEW.user_id, NEW.content_id, NEW.content_type, NEW.interaction_type, 'complete_velocity_burst',
        jsonb_build_object('completes_last_60s', v_velocity_completes));
      RETURN NULL;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_content_interaction ON public.content_interactions;
CREATE TRIGGER trg_validate_content_interaction
BEFORE INSERT ON public.content_interactions
FOR EACH ROW
EXECUTE FUNCTION public.validate_content_interaction();

-- 4. Update aggregates to skip suspicious + self-interactions
CREATE OR REPLACE FUNCTION public.refresh_post_watch_aggregates()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_post_id uuid;
BEGIN
  v_post_id := NEW.content_id;
  IF NEW.content_type NOT IN ('post','video') THEN
    RETURN NEW;
  END IF;
  IF NEW.is_suspicious THEN
    RETURN NEW;
  END IF;

  UPDATE public.community_posts p
  SET
    total_watches  = sub.total_watches,
    total_completes = sub.total_completes,
    total_skips    = sub.total_skips,
    avg_watch_seconds = sub.avg_watch_seconds,
    avg_completion_rate = sub.avg_completion_rate
  FROM (
    SELECT
      COUNT(*) FILTER (WHERE interaction_type = 'view') AS total_watches,
      COUNT(*) FILTER (WHERE interaction_type = 'complete') AS total_completes,
      COUNT(*) FILTER (WHERE interaction_type = 'skip') AS total_skips,
      COALESCE(AVG(watch_duration) FILTER (WHERE interaction_type IN ('view','complete') AND watch_duration IS NOT NULL),0) AS avg_watch_seconds,
      COALESCE(AVG(watch_percentage) FILTER (WHERE interaction_type IN ('view','complete') AND watch_percentage IS NOT NULL),0) AS avg_completion_rate
    FROM public.content_interactions
    WHERE content_id = v_post_id
      AND content_type IN ('post','video')
      AND is_suspicious = false
  ) sub
  WHERE p.id = v_post_id;

  RETURN NEW;
END;
$$;
