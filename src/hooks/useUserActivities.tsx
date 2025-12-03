import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { Heart, MessageCircle, Gavel, DollarSign, Eye, Award, UserPlus } from 'lucide-react';

export interface UserActivity {
  id: string;
  type: 'like' | 'comment' | 'bid' | 'sale' | 'view' | 'achievement' | 'follow';
  title: string;
  description: string;
  timestamp: string;
  icon: React.ElementType;
  color: string;
  user?: {
    name: string;
    avatar?: string;
  };
  amount?: number;
}

const getActivityIcon = (type: string) => {
  switch (type) {
    case 'like':
    case 'post_liked':
      return { icon: Heart, color: 'text-red-500' };
    case 'comment':
    case 'post_commented':
      return { icon: MessageCircle, color: 'text-blue-500' };
    case 'bid':
    case 'bid_placed':
    case 'auction_won':
      return { icon: Gavel, color: 'text-purple-500' };
    case 'sale':
    case 'sale_completed':
      return { icon: DollarSign, color: 'text-green-500' };
    case 'view':
    case 'profile_viewed':
      return { icon: Eye, color: 'text-gray-500' };
    case 'achievement':
    case 'achievement_earned':
      return { icon: Award, color: 'text-yellow-500' };
    case 'follow':
    case 'new_follower':
      return { icon: UserPlus, color: 'text-indigo-500' };
    default:
      return { icon: Eye, color: 'text-gray-500' };
  }
};

export const useUserActivities = (userId?: string, limit: number = 10) => {
  const { user } = useAuth();
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const targetUserId = userId || user?.id;

  useEffect(() => {
    if (!targetUserId) {
      setIsLoading(false);
      return;
    }

    const fetchActivities = async () => {
      setIsLoading(true);
      
      try {
        const { data, error } = await supabase
          .from('user_activities')
          .select('*')
          .eq('user_id', targetUserId)
          .order('created_at', { ascending: false })
          .limit(limit);

        if (error) throw error;

        const formattedActivities: UserActivity[] = (data || []).map((activity: any) => {
          const { icon, color } = getActivityIcon(activity.activity_type);
          return {
            id: activity.id,
            type: activity.activity_type as UserActivity['type'],
            title: activity.title,
            description: activity.description,
            timestamp: activity.created_at,
            icon,
            color,
            amount: activity.amount,
            user: activity.metadata?.user_name ? {
              name: activity.metadata.user_name,
              avatar: activity.metadata.user_avatar
            } : undefined
          };
        });

        setActivities(formattedActivities);
      } catch (error) {
        console.error('Error fetching user activities:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchActivities();

    // Subscribe to real-time updates
    const channel = supabase
      .channel('user-activities')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'user_activities',
          filter: `user_id=eq.${targetUserId}`
        },
        (payload) => {
          const newActivity = payload.new as any;
          const { icon, color } = getActivityIcon(newActivity.activity_type);
          
          setActivities(prev => [{
            id: newActivity.id,
            type: newActivity.activity_type,
            title: newActivity.title,
            description: newActivity.description,
            timestamp: newActivity.created_at,
            icon,
            color,
            amount: newActivity.amount,
            user: newActivity.metadata?.user_name ? {
              name: newActivity.metadata.user_name,
              avatar: newActivity.metadata.user_avatar
            } : undefined
          }, ...prev].slice(0, limit));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [targetUserId, limit]);

  return { activities, isLoading };
};

// Helper function to log activity from anywhere in the app
export const logActivity = async (
  userId: string,
  activityType: string,
  title: string,
  description: string,
  options?: {
    relatedId?: string;
    relatedUserId?: string;
    amount?: number;
    metadata?: Record<string, any>;
  }
) => {
  try {
    const { error } = await supabase.rpc('log_user_activity', {
      p_user_id: userId,
      p_activity_type: activityType,
      p_title: title,
      p_description: description,
      p_related_id: options?.relatedId || null,
      p_related_user_id: options?.relatedUserId || null,
      p_amount: options?.amount || null,
      p_metadata: options?.metadata || {}
    });

    if (error) throw error;
  } catch (error) {
    console.error('Error logging activity:', error);
  }
};
