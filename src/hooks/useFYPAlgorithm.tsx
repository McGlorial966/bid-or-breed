import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { FeedItem } from '@/components/feed/VideoFeedItem';

type FeedType = 'foryou' | 'following' | 'trending';

export const useFYPAlgorithm = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<FeedItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);
  const [currentFeedType, setCurrentFeedType] = useState<FeedType>('foryou');

  const fetchFeed = useCallback(async (feedType: FeedType, reset = false) => {
    setIsLoading(true);
    const newOffset = reset ? 0 : offset;

    try {
      let query;

      if (feedType === 'foryou' && user) {
        // Use the FYP function for personalized feed
        const { data, error } = await supabase.rpc('get_fyp_content', {
          p_user_id: user.id,
          p_limit: 10,
          p_offset: newOffset
        });

        if (error) throw error;

        // Mark these posts as seen so they don't repeat in subsequent batches
        if (data && data.length > 0) {
          const seenRows = data.map((d: any) => ({ user_id: user.id, post_id: d.id }));
          supabase.from('seen_posts').upsert(seenRows, { onConflict: 'user_id,post_id', ignoreDuplicates: true }).then(() => {});
        }

        const feedItems: FeedItem[] = (data || []).map((item: any) => ({
          id: item.id,
          author_id: item.author_id,
          author_name: item.author_name || 'Anonymous',
          author_avatar: item.author_avatar,
          author_type: item.author_type,
          title: item.title,
          content: item.content,
          images: item.images,
          tags: item.tags,
          video_url: item.video_url,
          video_thumbnail: item.video_thumbnail,
          video_duration: item.video_duration,
          content_type: item.content_type || 'text',
          likes_count: item.likes_count || 0,
          comments_count: item.comments_count || 0,
          shares_count: item.shares_count || 0,
          created_at: item.created_at
        }));

        if (reset) {
          setItems(feedItems);
        } else {
          setItems(prev => [...prev, ...feedItems]);
        }

        setHasMore(feedItems.length === 10);
        setOffset(newOffset + feedItems.length);

      } else if (feedType === 'following' && user) {
        // Get posts from followed users
        const { data: followedUsers } = await supabase
          .from('user_follows')
          .select('following_id')
          .eq('follower_id', user.id);

        const followedIds = followedUsers?.map(f => f.following_id) || [];

        if (followedIds.length === 0) {
          setItems([]);
          setHasMore(false);
          setIsLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from('community_posts')
          .select(`
            *,
            profiles:author_id (
              full_name,
              profile_image_url,
              account_type
            )
          `)
          .in('author_id', followedIds)
          .eq('status', 'published')
          .is('deleted_at', null)
          .order('created_at', { ascending: false })
          .range(newOffset, newOffset + 9);

        if (error) throw error;

        const feedItems: FeedItem[] = (data || []).map((item: any) => ({
          id: item.id,
          author_id: item.author_id,
          author_name: item.profiles?.full_name || 'Anonymous',
          author_avatar: item.profiles?.profile_image_url,
          author_type: item.profiles?.account_type,
          title: item.title,
          content: item.content,
          images: item.images,
          tags: item.tags,
          video_url: item.video_url,
          video_thumbnail: item.video_thumbnail,
          video_duration: item.video_duration,
          content_type: item.content_type || 'text',
          likes_count: item.likes_count || 0,
          comments_count: item.comments_count || 0,
          shares_count: item.shares_count || 0,
          created_at: item.created_at
        }));

        if (reset) {
          setItems(feedItems);
        } else {
          setItems(prev => [...prev, ...feedItems]);
        }

        setHasMore(feedItems.length === 10);
        setOffset(newOffset + feedItems.length);

      } else {
        // Trending or non-authenticated: Get by engagement
        const { data, error } = await supabase
          .from('community_posts')
          .select(`
            *,
            profiles:author_id (
              full_name,
              profile_image_url,
              account_type
            )
          `)
          .eq('status', 'published')
          .is('deleted_at', null)
          .order('likes_count', { ascending: false })
          .order('created_at', { ascending: false })
          .range(newOffset, newOffset + 9);

        if (error) throw error;

        const feedItems: FeedItem[] = (data || []).map((item: any) => ({
          id: item.id,
          author_id: item.author_id,
          author_name: item.profiles?.full_name || 'Anonymous',
          author_avatar: item.profiles?.profile_image_url,
          author_type: item.profiles?.account_type,
          title: item.title,
          content: item.content,
          images: item.images,
          tags: item.tags,
          video_url: item.video_url,
          video_thumbnail: item.video_thumbnail,
          video_duration: item.video_duration,
          content_type: item.content_type || 'text',
          likes_count: item.likes_count || 0,
          comments_count: item.comments_count || 0,
          shares_count: item.shares_count || 0,
          created_at: item.created_at
        }));

        if (reset) {
          setItems(feedItems);
        } else {
          setItems(prev => [...prev, ...feedItems]);
        }

        setHasMore(feedItems.length === 10);
        setOffset(newOffset + feedItems.length);
      }
    } catch (error) {
      console.error('Error fetching feed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, offset]);

  const changeFeedType = useCallback((feedType: FeedType) => {
    setCurrentFeedType(feedType);
    setOffset(0);
    setItems([]);
    fetchFeed(feedType, true);
  }, [fetchFeed]);

  const loadMore = useCallback(() => {
    if (!isLoading && hasMore) {
      fetchFeed(currentFeedType, false);
    }
  }, [isLoading, hasMore, fetchFeed, currentFeedType]);

  const refresh = useCallback(() => {
    fetchFeed(currentFeedType, true);
  }, [fetchFeed, currentFeedType]);

  return {
    items,
    isLoading,
    hasMore,
    currentFeedType,
    fetchFeed,
    changeFeedType,
    loadMore,
    refresh
  };
};
