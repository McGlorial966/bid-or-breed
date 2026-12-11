DROP POLICY IF EXISTS "Authenticated users can insert profile views" ON public.profile_views;
CREATE POLICY "Users can record their own profile views"
ON public.profile_views FOR INSERT TO authenticated
WITH CHECK (viewer_id = (SELECT auth.uid()) AND profile_id <> (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can view forum memberships" ON public.forum_memberships;
CREATE POLICY "Users can view related forum memberships"
ON public.forum_memberships FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()) OR public.has_role((SELECT auth.uid()), 'admin'::public.app_role));

DROP POLICY IF EXISTS "Users can view all bids" ON public.bids;
CREATE POLICY "Bidders and sellers can view auction bids"
ON public.bids FOR SELECT TO authenticated
USING (
  bidder_id = (SELECT auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.auctions a
    WHERE a.id = bids.auction_id AND a.seller_id = (SELECT auth.uid())
  )
  OR public.has_role((SELECT auth.uid()), 'admin'::public.app_role)
);

DROP POLICY IF EXISTS "Anyone can view comments" ON public.community_comments;
CREATE POLICY "Users can view comments on visible posts"
ON public.community_comments FOR SELECT TO anon, authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.community_posts p
    WHERE p.id = community_comments.post_id
  )
);

DROP POLICY IF EXISTS "Anyone can view follows" ON public.user_follows;
CREATE POLICY "Users can view related follows"
ON public.user_follows FOR SELECT TO authenticated
USING (
  follower_id = (SELECT auth.uid())
  OR following_id = (SELECT auth.uid())
  OR public.has_role((SELECT auth.uid()), 'admin'::public.app_role)
);

DROP POLICY IF EXISTS "Anyone can view pet passports" ON public.digital_pet_passports;
CREATE POLICY "Owners and admins can view pet passports"
ON public.digital_pet_passports FOR SELECT TO authenticated
USING (
  current_owner_id = (SELECT auth.uid())
  OR public.has_role((SELECT auth.uid()), 'admin'::public.app_role)
);

DROP POLICY IF EXISTS "Anyone can view ownership history" ON public.pet_ownership_history;
CREATE POLICY "Owners and admins can view ownership history"
ON public.pet_ownership_history FOR SELECT TO authenticated
USING (
  new_owner_id = (SELECT auth.uid())
  OR previous_owner_id = (SELECT auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.digital_pet_passports p
    WHERE p.id = pet_ownership_history.passport_id
      AND p.current_owner_id = (SELECT auth.uid())
  )
  OR public.has_role((SELECT auth.uid()), 'admin'::public.app_role)
);

DROP POLICY IF EXISTS "Anyone can view health records" ON public.pet_health_records;
CREATE POLICY "Owners and admins can view pet health records"
ON public.pet_health_records FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.digital_pet_passports p
    WHERE p.id = pet_health_records.passport_id
      AND p.current_owner_id = (SELECT auth.uid())
  )
  OR public.has_role((SELECT auth.uid()), 'admin'::public.app_role)
);

DROP POLICY IF EXISTS "Anyone can view posts" ON public.user_posts;
CREATE POLICY "Owners and followers can view profile posts"
ON public.user_posts FOR SELECT TO authenticated
USING (
  user_id = (SELECT auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.user_follows f
    WHERE f.follower_id = (SELECT auth.uid())
      AND f.following_id = user_posts.user_id
  )
  OR public.has_role((SELECT auth.uid()), 'admin'::public.app_role)
);

DROP POLICY IF EXISTS "Anyone can view comments" ON public.post_comments;
CREATE POLICY "Users can view comments on visible profile posts"
ON public.post_comments FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.user_posts p
    WHERE p.id = post_comments.post_id
  )
);

CREATE OR REPLACE FUNCTION public.get_public_profile_counts(p_user_id uuid)
RETURNS TABLE(followers bigint, following bigint, posts bigint)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT
    (SELECT count(*) FROM public.user_follows WHERE following_id = p_user_id),
    (SELECT count(*) FROM public.user_follows WHERE follower_id = p_user_id),
    (SELECT count(*) FROM public.user_posts WHERE user_id = p_user_id);
$$;
REVOKE ALL ON FUNCTION public.get_public_profile_counts(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_profile_counts(uuid) TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "Users can view chat attachments" ON storage.objects;
CREATE POLICY "Users can view chat attachments in their rooms"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'chat-attachments'
  AND (
    (storage.foldername(name))[1] = ((SELECT auth.uid())::text)
    OR EXISTS (
      SELECT 1
      FROM public.chat_messages m
      JOIN public.chat_participants cp ON cp.room_id = m.room_id
      CROSS JOIN LATERAL jsonb_array_elements(
        CASE
          WHEN jsonb_typeof(m.attachments) = 'array' THEN m.attachments
          ELSE '[]'::jsonb
        END
      ) AS attachment(value)
      WHERE cp.user_id = (SELECT auth.uid())
        AND cp.is_active = true
        AND attachment.value ->> 'url' LIKE '%' || storage.objects.name
    )
  )
);

DROP POLICY IF EXISTS "Authenticated users can upload videos" ON storage.objects;
CREATE POLICY "Authenticated users can upload videos to their own folder"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'feed-videos'
  AND (storage.foldername(name))[1] = ((SELECT auth.uid())::text)
);

DROP POLICY IF EXISTS "Authenticated users can upload community post images" ON storage.objects;
CREATE POLICY "Authenticated users can upload community images to their own folder"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'community-posts'
  AND (storage.foldername(name))[1] = ((SELECT auth.uid())::text)
);

DROP POLICY IF EXISTS "Users can upload chat attachments" ON storage.objects;
CREATE POLICY "Users can upload chat attachments to their own folder"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'chat-attachments'
  AND (storage.foldername(name))[1] = ((SELECT auth.uid())::text)
);