import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  Heart,
  MessageCircle,
  UserPlus,
  UserMinus,
  Eye,
  Globe,
  Building,
  Calendar
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useProfileViewTracking } from '@/hooks/useProfileViewTracking';
import UserPosts from './UserPosts';
import UserConnections from './UserConnections';

interface UserProfileViewProps {
  userId: string;
  onClose?: () => void;
  onMessage?: (userId: string) => void;
}

interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  bio: string | null;
  website_url: string | null;
  profile_image_url: string | null;
  account_type: string;
  address: string | null;
  created_at: string;
  followers_count: number;
  following_count: number;
  posts_count: number;
  is_following: boolean;
}

const UserProfileView: React.FC<UserProfileViewProps> = ({ userId, onClose, onMessage }) => {
  const { user, profile: currentUserProfile } = useAuth();
  const { toast } = useToast();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFollowLoading, setIsFollowLoading] = useState(false);

  // Track profile view when visiting another user's profile
  useProfileViewTracking(userId);

  useEffect(() => {
    fetchUserProfile();
  }, [userId]);

  const fetchUserProfile = async () => {
    try {
      setIsLoading(true);
      
      let profile;
      
      // If viewing own profile, get full data; otherwise use secure public function
      if (user && user.id === userId) {
        const { data, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single();
        
        if (profileError) throw profileError;
        profile = data;
      } else {
        // Use secure function for other users' profiles
        const { data, error: profileError } = await supabase
          .rpc('get_public_profile_info', { user_id_param: userId })
          .single();
        
        if (profileError) throw profileError;
        profile = data;
      }

      let followersCount = 0;
      let followingCount = 0;
      let postsCount = 0;
      if (user?.id === userId) {
        const [followersResult, followingResult, postsResult] = await Promise.all([
          supabase.from('user_follows').select('id', { count: 'exact', head: true }).eq('following_id', userId),
          supabase.from('user_follows').select('id', { count: 'exact', head: true }).eq('follower_id', userId),
          supabase.from('user_posts').select('id', { count: 'exact', head: true }).eq('user_id', userId)
        ]);
        followersCount = followersResult.count || 0;
        followingCount = followingResult.count || 0;
        postsCount = postsResult.count || 0;
      }

      // Check if current user is following this user
      let followStatus = false;
      if (user && user.id !== userId) {
        const { data: followData } = await supabase
          .from('user_follows')
          .select('id')
          .eq('follower_id', user.id)
          .eq('following_id', userId)
          .single();
        followStatus = !!followData;
      }

      setUserProfile({
        ...profile,
        followers_count: followersCount,
        following_count: followingCount,
        posts_count: postsCount,
        is_following: followStatus
      });

      setIsFollowing(followStatus);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      toast({
        title: "Error",
        description: "Failed to load user profile",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!user || user.id === userId) return;

    setIsFollowLoading(true);
    try {
      if (isFollowing) {
        // Unfollow
        const { error } = await supabase
          .from('user_follows')
          .delete()
          .eq('follower_id', user.id)
          .eq('following_id', userId);

        if (error) throw error;

        setIsFollowing(false);
        setUserProfile(prev => prev ? { ...prev, followers_count: prev.followers_count - 1 } : null);
        
        toast({
          title: "Unfollowed",
          description: `You are no longer following ${userProfile?.full_name || 'this user'}`,
        });
      } else {
        // Follow
        const { error } = await supabase
          .from('user_follows')
          .insert({
            follower_id: user.id,
            following_id: userId
          });

        if (error) throw error;

        setIsFollowing(true);
        setUserProfile(prev => prev ? { ...prev, followers_count: prev.followers_count + 1 } : null);
        
        toast({
          title: "Following",
          description: `You are now following ${userProfile?.full_name || 'this user'}`,
        });
      }
    } catch (error) {
      console.error('Error updating follow status:', error);
      toast({
        title: "Error",
        description: "Failed to update follow status",
        variant: "destructive",
      });
    } finally {
      setIsFollowLoading(false);
    }
  };

  const getAccountTypeBadge = (accountType: string) => {
    switch (accountType) {
      case 'breeder':
        return <Badge className="bg-green-100 text-green-800">🏆 Breeder</Badge>;
      case 'bidder':
        return <Badge className="bg-blue-100 text-blue-800">💼 Professional Bidder</Badge>;
      case 'admin':
        return <Badge className="bg-red-100 text-red-800">👑 Admin</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">👤 General User</Badge>;
    }
  };

  const canMessage = () => {
    return user && 
           user.id !== userId && 
           (currentUserProfile?.account_type === 'bidder' || 
            currentUserProfile?.account_type === 'breeder') &&
           (userProfile?.account_type === 'bidder' || 
            userProfile?.account_type === 'breeder');
  };

  const formatJoinDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long' 
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-bidbreed-purple"></div>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-500">User not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={userProfile.profile_image_url || '/placeholder.svg'} />
              <AvatarFallback className="text-2xl">
                {userProfile.full_name?.charAt(0) || userProfile.email?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold">
                    {userProfile.full_name || 'User Profile'}
                  </h1>
                  <p className="text-gray-600">{userProfile.email}</p>
                  {getAccountTypeBadge(userProfile.account_type)}
                </div>
                
                <div className="flex items-center space-x-2 mt-2 sm:mt-0">
                  {user && user.id !== userId && (
                    <>
                      <Button
                        onClick={handleFollow}
                        disabled={isFollowLoading}
                        variant={isFollowing ? "outline" : "default"}
                        size="sm"
                        className="flex items-center space-x-2"
                      >
                        {isFollowing ? <UserMinus className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                        <span>{isFollowing ? 'Unfollow' : 'Follow'}</span>
                      </Button>
                      
                      {canMessage() && onMessage && (
                        <Button
                          onClick={() => onMessage(userId)}
                          variant="outline"
                          size="sm"
                          className="flex items-center space-x-2"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span>Message</span>
                        </Button>
                      )}
                    </>
                  )}
                  
                  {onClose && (
                    <Button onClick={onClose} variant="ghost" size="sm">
                      ×
                    </Button>
                  )}
                </div>
              </div>

              {/* Profile Stats */}
              {user?.id === userId && (
                <div className="flex space-x-6 text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <span className="font-semibold">{userProfile.followers_count}</span>
                    <span>Followers</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="font-semibold">{userProfile.following_count}</span>
                    <span>Following</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="font-semibold">{userProfile.posts_count}</span>
                    <span>Posts</span>
                  </div>
                </div>
              )}

              {/* Profile Info */}
              <div className="space-y-1">
                {userProfile.bio && (
                  <p className="text-gray-700">{userProfile.bio}</p>
                )}
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  {userProfile.address && (
                    <div className="flex items-center space-x-1">
                      <MapPin className="h-4 w-4" />
                      <span>{userProfile.address}</span>
                    </div>
                  )}
                  {userProfile.website_url && (
                    <div className="flex items-center space-x-1">
                      <Globe className="h-4 w-4" />
                      <a 
                        href={userProfile.website_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        Website
                      </a>
                    </div>
                  )}
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-4 w-4" />
                    <span>Joined {formatJoinDate(userProfile.created_at)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Content Tabs */}
      <Tabs defaultValue="posts" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="posts" className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4" />
            Posts
          </TabsTrigger>
          <TabsTrigger value="connections" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Connections
          </TabsTrigger>
          <TabsTrigger value="about" className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            About
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts">
          {user?.id === userId || isFollowing ? (
            <UserPosts userId={userId} />
          ) : (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                Posts are limited to this user and their followers.
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="connections">
          <UserConnections userId={userId} />
        </TabsContent>

        <TabsContent value="about">
          <Card>
            <CardHeader>
              <CardTitle>About {userProfile.full_name || 'User'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Account Type</label>
                <div className="mt-1">{getAccountTypeBadge(userProfile.account_type)}</div>
              </div>
              
              {userProfile.bio && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Bio</label>
                  <p className="text-gray-900 mt-1">{userProfile.bio}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {userProfile.phone && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Phone</label>
                    <p className="text-gray-900">{userProfile.phone}</p>
                  </div>
                )}
                
                {userProfile.address && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Location</label>
                    <p className="text-gray-900">{userProfile.address}</p>
                  </div>
                )}
                
                <div>
                  <label className="text-sm font-medium text-gray-700">Member Since</label>
                  <p className="text-gray-900">{formatJoinDate(userProfile.created_at)}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700">Email</label>
                  <p className="text-gray-900">{userProfile.email}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserProfileView;