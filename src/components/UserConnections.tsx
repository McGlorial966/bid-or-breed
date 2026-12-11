import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Search, 
  Users, 
  UserPlus, 
  MessageCircle
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface UserConnectionsProps {
  userId: string;
}

interface Connection {
  id: string;
  full_name: string | null;
  email: string;
  profile_image_url: string | null;
  account_type: string;
  bio: string | null;
  created_at: string;
}

const UserConnections: React.FC<UserConnectionsProps> = ({ userId }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [followers, setFollowers] = useState<Connection[]>([]);
  const [following, setFollowing] = useState<Connection[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const isOwnProfile = user?.id === userId;

  useEffect(() => {
    fetchConnections();
  }, [userId, user?.id]);

  const fetchConnections = async () => {
    try {
      setIsLoading(true);

      if (!isOwnProfile) {
        setFollowers([]);
        setFollowing([]);
        return;
      }
      
      // Fetch follower IDs
      const { data: followersData, error: followersError } = await supabase
        .from('user_follows')
        .select('follower_id')
        .eq('following_id', userId);

      if (followersError) throw followersError;

      // Fetch following IDs
      const { data: followingData, error: followingError } = await supabase
        .from('user_follows')
        .select('following_id')
        .eq('follower_id', userId);

      if (followingError) throw followingError;

      // Get public profile info for followers
      const followersPromises = (followersData || []).map(({ follower_id }) =>
        supabase.rpc('get_public_profile_info', { user_id_param: follower_id }).single()
      );

      // Get public profile info for following
      const followingPromises = (followingData || []).map(({ following_id }) =>
        supabase.rpc('get_public_profile_info', { user_id_param: following_id }).single()
      );

      const [followersResults, followingResults] = await Promise.all([
        Promise.all(followersPromises),
        Promise.all(followingPromises)
      ]);

      const followersList: Connection[] = followersResults
        .filter(result => !result.error && result.data)
        .map(result => ({
          ...result.data,
          email: result.data.id, // Don't expose email in connections
          bio: result.data.bio
        }));

      const followingList: Connection[] = followingResults
        .filter(result => !result.error && result.data)
        .map(result => ({
          ...result.data,
          email: result.data.id, // Don't expose email in connections
          bio: result.data.bio
        }));

      setFollowers(followersList);
      setFollowing(followingList);
    } catch (error) {
      console.error('Error fetching connections:', error);
      toast({
        title: "Error",
        description: "Failed to load connections",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getAccountTypeBadge = (accountType: string) => {
    switch (accountType) {
      case 'breeder':
        return <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">Breeder</Badge>;
      case 'bidder':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs">Bidder</Badge>;
      case 'admin':
        return <Badge variant="secondary" className="bg-red-100 text-red-800 text-xs">Admin</Badge>;
      default:
        return <Badge variant="secondary" className="bg-gray-100 text-gray-800 text-xs">Member</Badge>;
    }
  };

  const filterConnections = (connections: Connection[]) => {
    if (!searchQuery.trim()) return connections;
    
    return connections.filter(connection =>
      connection.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      connection.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const ConnectionsList: React.FC<{ connections: Connection[], title: string }> = ({ connections, title }) => {
    const filteredConnections = filterConnections(connections);

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">{title} ({connections.length})</h3>
        </div>

        {filteredConnections.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-gray-700 mb-2">
                {searchQuery ? 'No results found' : `No ${title.toLowerCase()} yet`}
              </h4>
              <p className="text-gray-500">
                {searchQuery 
                  ? 'Try a different search term' 
                  : isOwnProfile 
                    ? 'Start connecting with other users!' 
                    : `Connection lists are visible only to this account owner.`
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredConnections.map((connection) => (
              <Card key={connection.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={connection.profile_image_url || '/placeholder.svg'} />
                      <AvatarFallback>
                        {connection.full_name?.charAt(0) || connection.email?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-semibold text-gray-900 truncate">
                          {connection.full_name || 'User'}
                        </h4>
                        {getAccountTypeBadge(connection.account_type)}
                      </div>
                      <p className="text-sm text-gray-600 truncate">{connection.email}</p>
                      {connection.bio && (
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{connection.bio}</p>
                      )}
                    </div>

                    <div className="flex items-center space-x-2">
                      {user && user.id !== connection.id && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex items-center space-x-1"
                          >
                            <UserPlus className="h-4 w-4" />
                            <span className="hidden sm:inline">Follow</span>
                          </Button>
                          
                          {(user.user_metadata?.account_type === 'bidder' || 
                            user.user_metadata?.account_type === 'breeder') &&
                           (connection.account_type === 'bidder' || 
                            connection.account_type === 'breeder') && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex items-center space-x-1"
                            >
                              <MessageCircle className="h-4 w-4" />
                              <span className="hidden sm:inline">Message</span>
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-bidbreed-purple"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <Input
          type="text"
          placeholder="Search connections..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Connections Tabs */}
      <Tabs defaultValue="followers" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="followers" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Followers
          </TabsTrigger>
          <TabsTrigger value="following" className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" />
            Following
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="followers" className="mt-6">
          <ConnectionsList connections={followers} title="Followers" />
        </TabsContent>
        
        <TabsContent value="following" className="mt-6">
          <ConnectionsList connections={following} title="Following" />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserConnections;