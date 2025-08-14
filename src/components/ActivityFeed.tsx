
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Heart, 
  MessageCircle, 
  Gavel, 
  DollarSign, 
  Award,
  Eye,
  Clock
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface ActivityItem {
  id: string;
  type: 'like' | 'comment' | 'bid' | 'post' | 'view' | 'achievement';
  title: string;
  description: string;
  timestamp: string;
  icon: React.ReactNode;
  color: string;
  user?: {
    name: string;
    avatar?: string;
  };
  amount?: number;
}

interface ActivityFeedProps {
  maxItems?: number;
}

const ActivityFeed: React.FC<ActivityFeedProps> = ({ maxItems = 5 }) => {
  const { user } = useAuth();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchActivities();
    }
  }, [user]);

  const fetchActivities = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const activityPromises = [
        // User posts
        supabase
          .from('user_posts')
          .select('id, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(3),
        
        // Post likes (user's posts being liked)
        supabase
          .from('post_likes')
          .select(`
            id, created_at,
            user_posts!inner(user_id)
          `)
          .eq('user_posts.user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(3),
        
        // Comments on user's posts
        supabase
          .from('post_comments')
          .select(`
            id, created_at,
            user_posts!inner(user_id)
          `)
          .eq('user_posts.user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(3),
        
        // User's bids
        supabase
          .from('bids')
          .select('id, created_at')
          .eq('bidder_id', user.id)
          .order('created_at', { ascending: false })
          .limit(3)
      ];

      const results = await Promise.all(activityPromises);
      const [posts, likes, comments, bids] = results;

      const allActivities: ActivityItem[] = [];

      // Add posts
      posts.data?.forEach(post => {
        allActivities.push({
          id: `post-${post.id}`,
          type: 'post',
          title: 'New post created',
          description: 'You created a new post',
          timestamp: post.created_at,
          icon: <MessageCircle className="h-4 w-4" />,
          color: 'bg-blue-100 text-blue-600'
        });
      });

      // Add likes
      likes.data?.forEach(like => {
        allActivities.push({
          id: `like-${like.id}`,
          type: 'like',
          title: 'Post liked',
          description: 'Someone liked your post',
          timestamp: like.created_at,
          icon: <Heart className="h-4 w-4" />,
          color: 'bg-red-100 text-red-600'
        });
      });

      // Add comments
      comments.data?.forEach(comment => {
        allActivities.push({
          id: `comment-${comment.id}`,
          type: 'comment',
          title: 'New comment',
          description: 'Someone commented on your post',
          timestamp: comment.created_at,
          icon: <MessageCircle className="h-4 w-4" />,
          color: 'bg-green-100 text-green-600'
        });
      });

      // Add bids
      bids.data?.forEach(bid => {
        allActivities.push({
          id: `bid-${bid.id}`,
          type: 'bid',
          title: 'Bid placed',
          description: 'You placed a bid',
          timestamp: bid.created_at,
          icon: <Gavel className="h-4 w-4" />,
          color: 'bg-purple-100 text-purple-600',
          amount: 0
        });
      });

      // Sort by timestamp and limit
      allActivities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setActivities(allActivities.slice(0, maxItems));

    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  };

  // Set up real-time updates
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('activity-updates')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_posts', filter: `user_id=eq.${user.id}` },
        () => fetchActivities()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'post_likes' },
        () => fetchActivities()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'post_comments' },
        () => fetchActivities()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bids', filter: `bidder_id=eq.${user.id}` },
        () => fetchActivities()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, maxItems]);

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const created = new Date(timestamp);
    const diffTime = Math.abs(now.getTime() - created.getTime());
    const diffMinutes = Math.ceil(diffTime / (1000 * 60));
    
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-start space-x-3">
              <div className={`rounded-full p-2 ${activity.color}`}>
                {activity.icon}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-foreground truncate">
                    {activity.title}
                  </p>
                  <div className="flex items-center text-xs text-muted-foreground">
                    <Clock className="h-3 w-3 mr-1" />
                    {getTimeAgo(activity.timestamp)}
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground mt-1">
                  {activity.description}
                </p>
                
                <div className="flex items-center justify-between mt-2">
                  {activity.user && (
                    <div className="flex items-center space-x-2">
                      <Avatar className="h-5 w-5">
                        <AvatarImage src={activity.user.avatar} />
                        <AvatarFallback className="text-xs">
                          {activity.user.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs text-muted-foreground">{activity.user.name}</span>
                    </div>
                  )}
                  
                  {activity.amount && (
                    <Badge variant="outline" className="text-xs">
                      ${activity.amount.toLocaleString()}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {activities.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p className="text-sm">No recent activity</p>
              <p className="text-xs mt-1">Start participating to see your activity here!</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ActivityFeed;
