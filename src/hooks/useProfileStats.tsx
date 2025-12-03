import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

interface ProfileStats {
  posts: number;
  favorites: number;
  profileViews: number;
  auctionsWon: number;
  followers: number;
  following: number;
}

export const useProfileStats = (userId?: string) => {
  const { user } = useAuth();
  const [stats, setStats] = useState<ProfileStats>({
    posts: 0,
    favorites: 0,
    profileViews: 0,
    auctionsWon: 0,
    followers: 0,
    following: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  const targetUserId = userId || user?.id;

  useEffect(() => {
    if (!targetUserId) {
      setIsLoading(false);
      return;
    }

    const fetchStats = async () => {
      setIsLoading(true);
      
      try {
        // Fetch all stats in parallel
        const [
          postsResult,
          favoritesResult,
          profileViewsResult,
          auctionsWonResult,
          followersResult,
          followingResult
        ] = await Promise.all([
          // Posts count
          supabase
            .from('user_posts')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', targetUserId),
          
          // Favorites count (posts user has liked)
          supabase
            .from('post_likes')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', targetUserId),
          
          // Profile views count
          supabase
            .from('profile_views')
            .select('id', { count: 'exact', head: true })
            .eq('profile_id', targetUserId),
          
          // Auctions won count
          supabase
            .from('auctions')
            .select('id', { count: 'exact', head: true })
            .eq('winner_id', targetUserId)
            .eq('status', 'completed'),
          
          // Followers count
          supabase
            .from('user_follows')
            .select('id', { count: 'exact', head: true })
            .eq('following_id', targetUserId),
          
          // Following count
          supabase
            .from('user_follows')
            .select('id', { count: 'exact', head: true })
            .eq('follower_id', targetUserId)
        ]);

        setStats({
          posts: postsResult.count || 0,
          favorites: favoritesResult.count || 0,
          profileViews: profileViewsResult.count || 0,
          auctionsWon: auctionsWonResult.count || 0,
          followers: followersResult.count || 0,
          following: followingResult.count || 0
        });
      } catch (error) {
        console.error('Error fetching profile stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [targetUserId]);

  return { stats, isLoading };
};
