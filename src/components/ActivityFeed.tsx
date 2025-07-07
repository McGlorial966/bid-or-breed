
import React from 'react';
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

interface ActivityItem {
  id: string;
  type: 'like' | 'comment' | 'bid' | 'sale' | 'view' | 'achievement';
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
  activities: ActivityItem[];
  maxItems?: number;
}

const ActivityFeed: React.FC<ActivityFeedProps> = ({ activities, maxItems = 5 }) => {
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

  const displayedActivities = activities.slice(0, maxItems);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {displayedActivities.map((activity) => (
            <div key={activity.id} className="flex items-start space-x-3">
              <div className={`rounded-full p-2 ${activity.color}`}>
                {activity.icon}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {activity.title}
                  </p>
                  <div className="flex items-center text-xs text-gray-500">
                    <Clock className="h-3 w-3 mr-1" />
                    {getTimeAgo(activity.timestamp)}
                  </div>
                </div>
                
                <p className="text-sm text-gray-600 mt-1">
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
                      <span className="text-xs text-gray-500">{activity.user.name}</span>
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
            <div className="text-center py-8 text-gray-500">
              <p className="text-sm">No recent activity</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ActivityFeed;

// Sample data generator for demonstration
export const sampleActivities: ActivityItem[] = [
  {
    id: '1',
    type: 'bid',
    title: 'New bid received',
    description: 'Someone placed a bid on Golden Retriever "Bella"',
    timestamp: '2025-01-07T14:30:00Z',
    icon: <Gavel className="h-4 w-4" />,
    color: 'bg-green-100 text-green-600',
    user: { name: 'Mike Johnson', avatar: '/placeholder.svg' },
    amount: 1850
  },
  {
    id: '2',
    type: 'like',
    title: 'Post liked',
    description: 'Your training tips post received 5 new likes',
    timestamp: '2025-01-07T12:15:00Z',
    icon: <Heart className="h-4 w-4" />,
    color: 'bg-red-100 text-red-600'
  },
  {
    id: '3',
    type: 'achievement',
    title: 'Achievement unlocked',
    description: 'You earned the "Popular Breeder" badge',
    timestamp: '2025-01-07T10:00:00Z',
    icon: <Award className="h-4 w-4" />,
    color: 'bg-yellow-100 text-yellow-600'
  },
  {
    id: '4',
    type: 'view',
    title: 'Profile viewed',
    description: 'Your profile was viewed 15 times today',
    timestamp: '2025-01-07T08:30:00Z',
    icon: <Eye className="h-4 w-4" />,
    color: 'bg-blue-100 text-blue-600'
  },
  {
    id: '5',
    type: 'sale',
    title: 'Sale completed',
    description: 'Labrador puppy "Max" was successfully sold',
    timestamp: '2025-01-06T16:45:00Z',
    icon: <DollarSign className="h-4 w-4" />,
    color: 'bg-green-100 text-green-600',
    amount: 2100
  }
];
