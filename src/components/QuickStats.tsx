import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';

interface QuickStatsProps {
  userId?: string;
}

interface Stats {
  posts: number;
  profileViews: number;
  favorites: number;
  auctionsWon: number;
}

const QuickStats: React.FC<QuickStatsProps> = ({ userId }) => {
  const [stats, setStats] = useState<Stats>({
    posts: 0,
    profileViews: 0,
    favorites: 0,
    auctionsWon: 0,
  });

  useEffect(() => {
    if (userId) {
      fetchStats();
    }
  }, [userId]);

  const fetchStats = async () => {
    if (!userId) return;

    try {
      // Fetch posts count
      const { count: postsCount } = await supabase
        .from('user_posts')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      // Fetch favorites count (likes given by user)
      const { count: favoritesCount } = await supabase
        .from('post_likes')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      setStats({
        posts: postsCount || 0,
        profileViews: 0, // Placeholder - would need a view tracking system
        favorites: favoritesCount || 0,
        auctionsWon: 0, // Placeholder - would need auction results tracking
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const statItems = [
    { label: 'Posts', value: stats.posts },
    { label: 'Profile views', value: stats.profileViews },
    { label: 'Favorites', value: stats.favorites },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {statItems.map((stat, index) => (
        <Card key={index}>
          <CardContent className="p-6 text-center">
            <h3 className="text-2xl font-bold text-purple-600">{stat.value}</h3>
            <p className="text-sm text-gray-600">{stat.label}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default QuickStats;