
import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { MessageCircle, Search, Crown, Briefcase, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface UserDirectoryProps {
  onStartChat: (roomId: string) => void;
}

interface User {
  id: string;
  full_name: string;
  email: string;
  account_type: string;
  profile_image_url?: string;
}

const UserDirectory: React.FC<UserDirectoryProps> = ({ onStartChat }) => {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [startingChats, setStartingChats] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchUsers();
  }, [user]);

  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = users.filter(u =>
        u.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else {
      setFilteredUsers(users);
    }
  }, [searchQuery, users]);

  const fetchUsers = async () => {
    if (!user) return;

    try {
      // Get all user IDs first, then fetch their public info
      const { data: userIds, error: idsError } = await supabase
        .from('profiles')
        .select('id')
        .neq('id', user.id)
        .order('id');

      if (idsError) throw idsError;

      if (!userIds?.length) {
        setUsers([]);
        setFilteredUsers([]);
        return;
      }

      // Fetch public profile info for each user
      const usersPromises = userIds.map(({ id }) =>
        supabase.rpc('get_public_profile_info', { user_id_param: id }).single()
      );

      const usersResults = await Promise.all(usersPromises);
      const users = usersResults
        .filter(result => !result.error && result.data)
        .map(result => ({
          id: result.data.id,
          full_name: result.data.full_name,
          email: result.data.id, // Don't expose email, use ID as placeholder
          account_type: result.data.account_type,
          profile_image_url: result.data.profile_image_url
        }));

      setUsers(users);
      setFilteredUsers(users);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const startPrivateChat = async (targetUserId: string) => {
    if (!user || startingChats.has(targetUserId)) return;

    setStartingChats(prev => new Set(prev).add(targetUserId));

    try {
      // Check if a private room already exists between these users
      const { data: existingRoom, error: checkError } = await (supabase as any)
        .from('chat_rooms')
        .select(`
          id,
          chat_participants!inner (user_id)
        `)
        .eq('room_type', 'private')
        .eq('chat_participants.user_id', user.id);

      if (checkError) throw checkError;

      // Find room where both users are participants
      let roomId = null;
      for (const room of existingRoom || []) {
        const { data: participants } = await (supabase as any)
          .from('chat_participants')
          .select('user_id')
          .eq('room_id', room.id)
          .eq('is_active', true);

        const participantIds = participants?.map(p => p.user_id) || [];
        if (participantIds.includes(targetUserId) && participantIds.length === 2) {
          roomId = room.id;
          break;
        }
      }

      // Create new room if none exists
      if (!roomId) {
        const { data: newRoom, error: roomError } = await (supabase as any)
          .from('chat_rooms')
          .insert({
            room_type: 'private'
          })
          .select()
          .single();

        if (roomError) throw roomError;
        roomId = newRoom.id;

        // Add both users as participants
        const { error: participantsError } = await (supabase as any)
          .from('chat_participants')
          .insert([
            { room_id: roomId, user_id: user.id },
            { room_id: roomId, user_id: targetUserId }
          ]);

        if (participantsError) throw participantsError;
      }

      onStartChat(roomId);
    } catch (error) {
      console.error('Error starting chat:', error);
    } finally {
      setStartingChats(prev => {
        const newSet = new Set(prev);
        newSet.delete(targetUserId);
        return newSet;
      });
    }
  };

  const getAccountTypeIcon = (accountType: string) => {
    switch (accountType) {
      case 'breeder':
        return <Crown className="w-3 h-3" />;
      case 'bidder':
        return <Briefcase className="w-3 h-3" />;
      default:
        return <User className="w-3 h-3" />;
    }
  };

  const getAccountTypeBadge = (accountType: string) => {
    switch (accountType) {
      case 'breeder':
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            {getAccountTypeIcon(accountType)}
            <span className="ml-1">Breeder</span>
          </Badge>
        );
      case 'bidder':
        return (
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            {getAccountTypeIcon(accountType)}
            <span className="ml-1">Bidder</span>
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary" className="bg-gray-100 text-gray-800">
            {getAccountTypeIcon(accountType)}
            <span className="ml-1">Member</span>
          </Badge>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-bidbreed-purple"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <Input
          type="text"
          placeholder="Search users by name or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Users List */}
      {filteredUsers.length === 0 ? (
        <div className="text-center p-8">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            {searchQuery ? 'No users found' : 'No users available'}
          </h3>
          <p className="text-gray-500">
            {searchQuery ? 'Try a different search term' : 'Check back later for new members'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredUsers.map((userData) => (
            <div
              key={userData.id}
              className="flex items-center justify-between p-4 bg-white rounded-lg border hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-gray-600 font-semibold">
                    {(userData.full_name || userData.email).charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {userData.full_name || 'Unknown User'}
                  </h3>
                  <p className="text-sm text-gray-600">{userData.email}</p>
                  <div className="mt-1">
                    {getAccountTypeBadge(userData.account_type)}
                  </div>
                </div>
              </div>
              <Button
                onClick={() => startPrivateChat(userData.id)}
                disabled={startingChats.has(userData.id)}
                size="sm"
                className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple"
              >
                {startingChats.has(userData.id) ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <>
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Message
                  </>
                )}
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserDirectory;
