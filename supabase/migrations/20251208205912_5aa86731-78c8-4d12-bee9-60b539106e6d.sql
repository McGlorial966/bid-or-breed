-- ============================================
-- AUTOMATION SYSTEM: Database Triggers & Functions
-- ============================================

-- Add unique constraint on user_achievements if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'user_achievements_user_achievement_unique'
  ) THEN
    ALTER TABLE user_achievements ADD CONSTRAINT user_achievements_user_achievement_unique UNIQUE (user_id, achievement_id);
  END IF;
END $$;

-- Add unique constraint on achievements name if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'achievements_name_key'
  ) THEN
    ALTER TABLE achievements ADD CONSTRAINT achievements_name_key UNIQUE (name);
  END IF;
END $$;

-- 1. ACTIVITY LOGGING TRIGGERS
-- ============================================

-- 1.1 Log Bid Placed Activity
CREATE OR REPLACE FUNCTION public.log_bid_placed_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  auction_info RECORD;
BEGIN
  SELECT a.current_bid, an.name as animal_name
  INTO auction_info
  FROM auctions a
  JOIN animals an ON a.animal_id = an.id
  WHERE a.id = NEW.auction_id;

  INSERT INTO user_activities (user_id, activity_type, title, description, related_id, amount)
  VALUES (
    NEW.bidder_id, 
    'bid_placed', 
    'Bid Placed', 
    'You placed a bid of $' || NEW.amount || ' on ' || COALESCE(auction_info.animal_name, 'an auction'),
    NEW.auction_id,
    NEW.amount
  );
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_bid_placed ON bids;
CREATE TRIGGER on_bid_placed
  AFTER INSERT ON bids
  FOR EACH ROW EXECUTE FUNCTION log_bid_placed_activity();

-- 1.2 Log Outbid Notification
CREATE OR REPLACE FUNCTION public.notify_outbid()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  previous_bidder_id UUID;
  auction_info RECORD;
BEGIN
  SELECT bidder_id INTO previous_bidder_id
  FROM bids
  WHERE auction_id = NEW.auction_id
    AND id != NEW.id
    AND status = 'active'
  ORDER BY amount DESC
  LIMIT 1;

  IF previous_bidder_id IS NOT NULL AND previous_bidder_id != NEW.bidder_id THEN
    SELECT an.name as animal_name
    INTO auction_info
    FROM auctions a
    JOIN animals an ON a.animal_id = an.id
    WHERE a.id = NEW.auction_id;

    INSERT INTO notifications (user_id, title, message, type)
    VALUES (
      previous_bidder_id,
      'You have been outbid!',
      'Someone placed a higher bid of $' || NEW.amount || ' on ' || COALESCE(auction_info.animal_name, 'an auction'),
      'outbid'
    );

    INSERT INTO user_activities (user_id, activity_type, title, description, related_id, amount)
    VALUES (
      previous_bidder_id,
      'outbid',
      'Outbid',
      'You were outbid on ' || COALESCE(auction_info.animal_name, 'an auction') || '. New highest bid: $' || NEW.amount,
      NEW.auction_id,
      NEW.amount
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_outbid ON bids;
CREATE TRIGGER on_outbid
  AFTER INSERT ON bids
  FOR EACH ROW EXECUTE FUNCTION notify_outbid();

-- 1.3 Log Auction Won Activity
CREATE OR REPLACE FUNCTION public.log_auction_won_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  auction_info RECORD;
BEGIN
  IF NEW.status = 'ended' AND NEW.winner_id IS NOT NULL AND (OLD.status != 'ended' OR OLD.winner_id IS NULL) THEN
    SELECT an.name as animal_name
    INTO auction_info
    FROM animals an
    WHERE an.id = NEW.animal_id;

    INSERT INTO user_activities (user_id, activity_type, title, description, related_id, amount)
    VALUES (
      NEW.winner_id,
      'auction_won',
      'Auction Won!',
      'Congratulations! You won ' || COALESCE(auction_info.animal_name, 'an auction') || ' with a bid of $' || NEW.current_bid,
      NEW.id,
      NEW.current_bid
    );

    INSERT INTO user_activities (user_id, activity_type, title, description, related_id, amount)
    VALUES (
      NEW.seller_id,
      'sale_completed',
      'Sale Completed',
      'Your ' || COALESCE(auction_info.animal_name, 'auction item') || ' sold for $' || NEW.current_bid,
      NEW.id,
      NEW.current_bid
    );
  END IF;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auction_won ON auctions;
CREATE TRIGGER on_auction_won
  AFTER UPDATE ON auctions
  FOR EACH ROW EXECUTE FUNCTION log_auction_won_activity();

-- 1.4 Log New Follower Activity
CREATE OR REPLACE FUNCTION public.log_new_follower_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  follower_name TEXT;
  follower_avatar TEXT;
BEGIN
  SELECT full_name, profile_image_url INTO follower_name, follower_avatar
  FROM profiles WHERE id = NEW.follower_id;
  
  INSERT INTO user_activities (user_id, activity_type, title, description, related_user_id, metadata)
  VALUES (
    NEW.following_id,
    'new_follower',
    'New Follower',
    COALESCE(follower_name, 'Someone') || ' started following you',
    NEW.follower_id,
    jsonb_build_object('follower_name', follower_name, 'follower_avatar', follower_avatar)
  );
  
  INSERT INTO notifications (user_id, title, message, type)
  VALUES (
    NEW.following_id,
    'New Follower',
    COALESCE(follower_name, 'Someone') || ' started following you',
    'new_follower'
  );
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_new_follower ON user_follows;
CREATE TRIGGER on_new_follower
  AFTER INSERT ON user_follows
  FOR EACH ROW EXECUTE FUNCTION log_new_follower_activity();

-- 1.5 Log Post Liked Activity
CREATE OR REPLACE FUNCTION public.log_post_liked_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  post_author_id UUID;
  liker_name TEXT;
BEGIN
  SELECT user_id INTO post_author_id 
  FROM user_posts WHERE id = NEW.post_id;
  
  SELECT full_name INTO liker_name 
  FROM profiles WHERE id = NEW.user_id;
  
  IF post_author_id IS NOT NULL AND post_author_id != NEW.user_id THEN
    INSERT INTO user_activities (user_id, activity_type, title, description, related_id, related_user_id)
    VALUES (
      post_author_id,
      'post_liked',
      'Post Liked',
      COALESCE(liker_name, 'Someone') || ' liked your post',
      NEW.post_id,
      NEW.user_id
    );
  END IF;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_post_liked ON post_likes;
CREATE TRIGGER on_post_liked
  AFTER INSERT ON post_likes
  FOR EACH ROW EXECUTE FUNCTION log_post_liked_activity();

-- 2. PROFILE VIEW TRACKING TRIGGER
-- ============================================

CREATE OR REPLACE FUNCTION public.log_profile_view_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  viewer_name TEXT;
  recent_view_count INTEGER;
BEGIN
  IF NEW.viewer_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT full_name INTO viewer_name 
  FROM profiles WHERE id = NEW.viewer_id;
  
  SELECT COUNT(*) INTO recent_view_count
  FROM profile_views
  WHERE profile_id = NEW.profile_id 
    AND viewer_id = NEW.viewer_id
    AND viewed_at > NOW() - INTERVAL '1 day';
  
  IF recent_view_count <= 1 THEN
    INSERT INTO user_activities (user_id, activity_type, title, description, related_user_id)
    VALUES (
      NEW.profile_id,
      'profile_viewed',
      'Profile View',
      COALESCE(viewer_name, 'Someone') || ' viewed your profile',
      NEW.viewer_id
    );
  END IF;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_profile_viewed ON profile_views;
CREATE TRIGGER on_profile_viewed
  AFTER INSERT ON profile_views
  FOR EACH ROW EXECUTE FUNCTION log_profile_view_activity();

-- 3. REWARDS AUTOMATION SYSTEM
-- ============================================

-- Create achievement checker function
CREATE OR REPLACE FUNCTION public.check_and_grant_achievements(user_id_param UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  achievement RECORD;
  granted_count INTEGER := 0;
  current_value INTEGER;
  required_count INTEGER;
  action_type TEXT;
  profile_data RECORD;
  already_granted BOOLEAN;
BEGIN
  SELECT full_name, profile_image_url, bio INTO profile_data
  FROM profiles WHERE id = user_id_param;

  FOR achievement IN 
    SELECT * FROM achievements
  LOOP
    -- Check if already granted
    SELECT EXISTS(
      SELECT 1 FROM user_achievements 
      WHERE user_id = user_id_param AND achievement_id = achievement.id
    ) INTO already_granted;
    
    IF already_granted THEN
      CONTINUE;
    END IF;

    action_type := achievement.requirements->>'action';
    required_count := COALESCE((achievement.requirements->>'count')::INTEGER, 1);
    current_value := 0;
    
    CASE action_type
      WHEN 'profile_complete' THEN
        IF profile_data.full_name IS NOT NULL 
           AND profile_data.profile_image_url IS NOT NULL 
           AND profile_data.bio IS NOT NULL THEN
          current_value := 1;
        END IF;
        
      WHEN 'first_post', 'post_count' THEN
        SELECT COUNT(*) INTO current_value 
        FROM user_posts WHERE user_id = user_id_param;
        
      WHEN 'first_bid', 'bid_count' THEN
        SELECT COUNT(*) INTO current_value 
        FROM bids WHERE bidder_id = user_id_param;
        
      WHEN 'first_win', 'win_count' THEN
        SELECT COUNT(*) INTO current_value 
        FROM auctions WHERE winner_id = user_id_param AND status = 'ended';
        
      WHEN 'first_sale', 'sale_count' THEN
        SELECT COUNT(*) INTO current_value 
        FROM auctions WHERE seller_id = user_id_param AND status = 'ended' AND winner_id IS NOT NULL;
        
      WHEN 'followers_milestone' THEN
        SELECT COUNT(*) INTO current_value 
        FROM user_follows WHERE following_id = user_id_param;
        
      ELSE
        current_value := 0;
    END CASE;
    
    IF current_value >= required_count THEN
      INSERT INTO user_achievements (user_id, achievement_id)
      VALUES (user_id_param, achievement.id);
      
      INSERT INTO user_rewards (user_id, points, experience_points, total_earned_points, level)
      VALUES (user_id_param, achievement.points_reward, achievement.points_reward, achievement.points_reward, 1)
      ON CONFLICT (user_id) DO UPDATE
      SET points = user_rewards.points + achievement.points_reward,
          experience_points = user_rewards.experience_points + achievement.points_reward,
          total_earned_points = user_rewards.total_earned_points + achievement.points_reward,
          updated_at = NOW();
      
      INSERT INTO user_activities (user_id, activity_type, title, description, metadata)
      VALUES (
        user_id_param,
        'achievement_earned',
        'Achievement Unlocked!',
        'You earned the "' || achievement.name || '" achievement (+' || achievement.points_reward || ' points)',
        jsonb_build_object(
          'achievement_id', achievement.id,
          'achievement_name', achievement.name, 
          'achievement_icon', achievement.icon,
          'points', achievement.points_reward,
          'rarity', achievement.rarity
        )
      );
      
      INSERT INTO notifications (user_id, title, message, type)
      VALUES (
        user_id_param,
        'Achievement Unlocked: ' || achievement.name,
        'You earned +' || achievement.points_reward || ' points! ' || achievement.description,
        'achievement'
      );
      
      granted_count := granted_count + 1;
    END IF;
  END LOOP;
  
  UPDATE user_rewards
  SET level = GREATEST(1, FLOOR(experience_points / 500) + 1)
  WHERE user_id = user_id_param;
  
  RETURN granted_count;
END;
$$;

-- 4. ACHIEVEMENT CHECK TRIGGERS
-- ============================================

CREATE OR REPLACE FUNCTION public.check_achievements_after_bid()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  PERFORM check_and_grant_achievements(NEW.bidder_id);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS check_achievements_on_bid ON bids;
CREATE TRIGGER check_achievements_on_bid
  AFTER INSERT ON bids
  FOR EACH ROW EXECUTE FUNCTION check_achievements_after_bid();

CREATE OR REPLACE FUNCTION public.check_achievements_after_post()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  PERFORM check_and_grant_achievements(NEW.user_id);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS check_achievements_on_post ON user_posts;
CREATE TRIGGER check_achievements_on_post
  AFTER INSERT ON user_posts
  FOR EACH ROW EXECUTE FUNCTION check_achievements_after_post();

CREATE OR REPLACE FUNCTION public.check_achievements_after_follow()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  PERFORM check_and_grant_achievements(NEW.following_id);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS check_achievements_on_follow ON user_follows;
CREATE TRIGGER check_achievements_on_follow
  AFTER INSERT ON user_follows
  FOR EACH ROW EXECUTE FUNCTION check_achievements_after_follow();

CREATE OR REPLACE FUNCTION public.check_achievements_after_auction_end()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.status = 'ended' AND OLD.status != 'ended' THEN
    IF NEW.winner_id IS NOT NULL THEN
      PERFORM check_and_grant_achievements(NEW.winner_id);
    END IF;
    PERFORM check_and_grant_achievements(NEW.seller_id);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS check_achievements_on_auction_end ON auctions;
CREATE TRIGGER check_achievements_on_auction_end
  AFTER UPDATE ON auctions
  FOR EACH ROW EXECUTE FUNCTION check_achievements_after_auction_end();

CREATE OR REPLACE FUNCTION public.check_achievements_after_profile_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  PERFORM check_and_grant_achievements(NEW.id);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS check_achievements_on_profile_update ON profiles;
CREATE TRIGGER check_achievements_on_profile_update
  AFTER UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION check_achievements_after_profile_update();