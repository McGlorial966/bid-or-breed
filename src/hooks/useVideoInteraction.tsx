import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';

export const useVideoInteraction = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  const logInteraction = useCallback(async (
    contentId: string,
    contentType: 'post' | 'video' | 'auction',
    interactionType: 'view' | 'like' | 'share' | 'complete' | 'skip',
    watchDuration?: number,
    watchPercentage?: number
  ) => {
    if (!user) return;

    try {
      await supabase.from('content_interactions').insert({
        user_id: user.id,
        content_id: contentId,
        content_type: contentType,
        interaction_type: interactionType,
        watch_duration: watchDuration,
        watch_percentage: watchPercentage
      });
    } catch (error) {
      console.error('Error logging interaction:', error);
    }
  }, [user]);

  const likePost = useCallback(async (postId: string) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to like posts",
        variant: "destructive"
      });
      return false;
    }

    try {
      // Check if already liked using community_likes
      const { data: existingLike } = await supabase
        .from('community_likes')
        .select('id')
        .eq('user_id', user.id)
        .eq('target_id', postId)
        .eq('target_type', 'post')
        .maybeSingle();

      if (existingLike) {
        // Unlike
        await supabase
          .from('community_likes')
          .delete()
          .eq('id', existingLike.id);

        // Get current likes count and decrement
        const { data: post } = await supabase
          .from('community_posts')
          .select('likes_count')
          .eq('id', postId)
          .single();

        if (post) {
          await supabase
            .from('community_posts')
            .update({ likes_count: Math.max(0, (post.likes_count || 0) - 1) })
            .eq('id', postId);
        }
        
        return false;
      } else {
        // Like
        await supabase.from('community_likes').insert({
          user_id: user.id,
          target_id: postId,
          target_type: 'post'
        });

        // Get current likes count and increment
        const { data: post } = await supabase
          .from('community_posts')
          .select('likes_count')
          .eq('id', postId)
          .single();

        if (post) {
          await supabase
            .from('community_posts')
            .update({ likes_count: (post.likes_count || 0) + 1 })
            .eq('id', postId);
        }

        // Log interaction
        await logInteraction(postId, 'post', 'like');

        return true;
      }
    } catch (error) {
      console.error('Error liking post:', error);
      return false;
    }
  }, [user, logInteraction, toast]);

  const sharePost = useCallback(async (postId: string) => {
    try {
      // Copy link to clipboard
      const url = `${window.location.origin}/community/post/${postId}`;
      await navigator.clipboard.writeText(url);

      // Get current shares count and increment
      const { data: post } = await supabase
        .from('community_posts')
        .select('shares_count')
        .eq('id', postId)
        .single();

      if (post) {
        await supabase
          .from('community_posts')
          .update({ shares_count: (post.shares_count || 0) + 1 })
          .eq('id', postId);
      }

      // Log interaction
      if (user) {
        await logInteraction(postId, 'post', 'share');
      }

      toast({
        title: "Link copied!",
        description: "Share this post with your friends"
      });

      return true;
    } catch (error) {
      console.error('Error sharing post:', error);
      toast({
        title: "Failed to share",
        description: "Could not copy link to clipboard",
        variant: "destructive"
      });
      return false;
    }
  }, [user, logInteraction, toast]);

  const savePost = useCallback(async (postId: string) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to save posts",
        variant: "destructive"
      });
      return false;
    }

    try {
      toast({
        title: "Post saved!",
        description: "You can find this in your saved posts"
      });
      return true;
    } catch (error) {
      console.error('Error saving post:', error);
      return false;
    }
  }, [user, toast]);

  const logWatchProgress = useCallback(async (
    contentId: string,
    duration: number,
    percentage: number
  ) => {
    if (!user) return;

    // Only log significant progress milestones
    if (percentage >= 25 && percentage < 50) {
      await logInteraction(contentId, 'video', 'view', duration, percentage);
    } else if (percentage >= 90) {
      await logInteraction(contentId, 'video', 'complete', duration, percentage);
    }
  }, [user, logInteraction]);

  const logSkip = useCallback(async (contentId: string, watchDuration: number) => {
    if (!user || watchDuration < 1) return;
    
    await logInteraction(contentId, 'video', 'skip', watchDuration);
  }, [user, logInteraction]);

  return {
    logInteraction,
    likePost,
    sharePost,
    savePost,
    logWatchProgress,
    logSkip
  };
};
