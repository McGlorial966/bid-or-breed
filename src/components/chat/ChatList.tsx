
import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { MessageCircle, Users2, Clock } from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';

interface ChatListProps {
  onSelectRoom: (roomId: string) => void;
}

interface ChatRoom {
  id: string;
  name: string | null;
  room_type: string;
  updated_at: string;
  last_message?: {
    content: string;
    sender_name: string;
    created_at: string;
  };
  unread_count: number;
  participant_names: string[];
}

const ChatList: React.FC<ChatListProps> = ({ onSelectRoom }) => {
  const { user } = useAuth();
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    fetchChatRooms();
    
    // Subscribe to real-time updates
    const channel = supabase
      .channel('chat-rooms-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'chat_messages'
      }, () => {
        fetchChatRooms();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const fetchChatRooms = async () => {
    if (!user) return;

    try {
      // Get rooms where user is a participant
      const { data: roomsData, error: roomsError } = await (supabase as any)
        .from('chat_participants')
        .select(`
          room_id,
          chat_rooms!inner (
            id,
            name,
            room_type,
            updated_at
          )
        `)
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('chat_rooms(updated_at)', { ascending: false });

      if (roomsError) throw roomsError;

      const roomsWithDetails = await Promise.all(
        (roomsData || []).map(async (room: any) => {
          const roomId = room.chat_rooms.id;

          // Get last message with sender profile
          const { data: lastMessageData } = await (supabase as any)
            .from('chat_messages')
            .select(`
              content,
              created_at,
              sender_id
            `)
            .eq('room_id', roomId)
            .eq('is_deleted', false)
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

          let lastMessage = undefined;
          if (lastMessageData) {
            // Get sender profile separately
            const { data: senderProfile } = await (supabase as any)
              .from('profiles')
              .select('full_name')
              .eq('id', lastMessageData.sender_id)
              .single();

            lastMessage = {
              content: lastMessageData.content,
              sender_name: senderProfile?.full_name || 'Unknown',
              created_at: lastMessageData.created_at
            };
          }

          // Get participant profiles for private chats
          const { data: participantIds } = await (supabase as any)
            .from('chat_participants')
            .select('user_id')
            .eq('room_id', roomId)
            .eq('is_active', true)
            .neq('user_id', user.id);

          let participantNames: string[] = [];
          if (participantIds && participantIds.length > 0) {
            const { data: participantProfiles } = await (supabase as any)
              .from('profiles')
              .select('full_name')
              .in('id', participantIds.map((p: any) => p.user_id));

            participantNames = participantProfiles?.map((p: any) => p.full_name).filter(Boolean) || [];
          }

          // Get unread count (simplified - could be enhanced with actual read status)
          const unreadCount = 0; // TODO: Implement actual unread counting

          return {
            id: roomId,
            name: room.chat_rooms.name,
            room_type: room.chat_rooms.room_type,
            updated_at: room.chat_rooms.updated_at,
            last_message: lastMessage,
            unread_count: unreadCount,
            participant_names: participantNames
          };
        })
      );

      setRooms(roomsWithDetails as ChatRoom[]);
    } catch (error) {
      console.error('Error fetching chat rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    if (isToday(date)) {
      return format(date, 'HH:mm');
    } else if (isYesterday(date)) {
      return 'Yesterday';
    } else {
      return format(date, 'MMM dd');
    }
  };

  const getRoomDisplayName = (room: ChatRoom) => {
    if (room.name) return room.name;
    if (room.room_type === 'private' && room.participant_names.length > 0) {
      return room.participant_names[0];
    }
    return 'Chat Room';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-bidbreed-purple"></div>
      </div>
    );
  }

  if (rooms.length === 0) {
    return (
      <div className="text-center p-8">
        <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-700 mb-2">No conversations yet</h3>
        <p className="text-gray-500">Start a new conversation from the Find Users tab</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {rooms.map((room) => (
        <div
          key={room.id}
          onClick={() => onSelectRoom(room.id)}
          className="flex items-center p-4 bg-white rounded-lg border hover:bg-gray-50 cursor-pointer transition-colors"
        >
          <div className="flex-shrink-0 mr-3">
            {room.room_type === 'group' ? (
              <div className="w-12 h-12 bg-bidbreed-purple/10 rounded-full flex items-center justify-center">
                <Users2 className="w-6 h-6 text-bidbreed-purple" />
              </div>
            ) : (
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-semibold">
                  {getRoomDisplayName(room).charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>

          <div className="flex-grow min-w-0">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 truncate">
                {getRoomDisplayName(room)}
              </h3>
              {room.last_message && (
                <span className="text-xs text-gray-500 flex items-center">
                  <Clock className="w-3 h-3 mr-1" />
                  {formatTime(room.last_message.created_at)}
                </span>
              )}
            </div>
            
            {room.last_message ? (
              <p className="text-sm text-gray-600 truncate">
                <span className="font-medium">{room.last_message.sender_name}:</span>{' '}
                {room.last_message.content}
              </p>
            ) : (
              <p className="text-sm text-gray-500 italic">No messages yet</p>
            )}
          </div>

          {room.unread_count > 0 && (
            <div className="flex-shrink-0 ml-2">
              <span className="bg-bidbreed-purple text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                {room.unread_count}
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default ChatList;
