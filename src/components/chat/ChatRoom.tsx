
import React, { useEffect, useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { ArrowLeft, Send, MoreVertical, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import MessageBubble from './MessageBubble';

interface ChatRoomProps {
  roomId: string;
  onBack: () => void;
}

interface Message {
  id: string;
  content: string;
  sender_id: string;
  sender_name: string;
  sender_avatar?: string;
  created_at: string;
  message_type: string;
}

interface RoomInfo {
  id: string;
  name: string | null;
  room_type: string;
  participant_names: string[];
}

const ChatRoom: React.FC<ChatRoomProps> = ({ roomId, onBack }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [roomInfo, setRoomInfo] = useState<RoomInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user || !roomId) return;

    fetchRoomInfo();
    fetchMessages();

    // Subscribe to real-time messages
    const channel = supabase
      .channel(`chat-room-${roomId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `room_id=eq.${roomId}`
      }, (payload) => {
        console.log('New message received:', payload);
        fetchMessages(); // Refetch to get sender info
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, roomId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchRoomInfo = async () => {
    try {
      const { data: roomData, error: roomError } = await (supabase as any)
        .from('chat_rooms')
        .select('id, name, room_type')
        .eq('id', roomId)
        .single();

      if (roomError) throw roomError;

      // Get participant user IDs
      const { data: participantIds } = await (supabase as any)
        .from('chat_participants')
        .select('user_id')
        .eq('room_id', roomId)
        .eq('is_active', true)
        .neq('user_id', user?.id);

      let participantNames: string[] = [];
      if (participantIds && participantIds.length > 0) {
        // Get participant profiles separately
        const { data: participantProfiles } = await (supabase as any)
          .from('profiles')
          .select('full_name')
          .in('id', participantIds.map((p: any) => p.user_id));

        participantNames = participantProfiles?.map((p: any) => p.full_name).filter(Boolean) || [];
      }

      setRoomInfo({
        ...roomData,
        participant_names: participantNames
      });
    } catch (error) {
      console.error('Error fetching room info:', error);
    }
  };

  const fetchMessages = async () => {
    try {
      const { data: messagesData, error } = await (supabase as any)
        .from('chat_messages')
        .select(`
          id,
          content,
          sender_id,
          created_at,
          message_type
        `)
        .eq('room_id', roomId)
        .eq('is_deleted', false)
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Get sender profiles for all messages
      const senderIds = [...new Set(messagesData.map((msg: any) => msg.sender_id))];
      const { data: senderProfiles } = await (supabase as any)
        .from('profiles')
        .select('id, full_name, profile_image_url')
        .in('id', senderIds);

      const senderProfileMap = new Map();
      senderProfiles?.forEach((profile: any) => {
        senderProfileMap.set(profile.id, profile);
      });

      const formattedMessages = messagesData.map((msg: any) => {
        const senderProfile = senderProfileMap.get(msg.sender_id);
        return {
          id: msg.id,
          content: msg.content,
          sender_id: msg.sender_id,
          sender_name: senderProfile?.full_name || 'Unknown User',
          sender_avatar: senderProfile?.profile_image_url,
          created_at: msg.created_at,
          message_type: msg.message_type
        };
      });

      setMessages(formattedMessages as Message[]);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !user || sending) return;

    setSending(true);
    try {
      const { error } = await (supabase as any)
        .from('chat_messages')
        .insert({
          room_id: roomId,
          sender_id: user.id,
          content: newMessage.trim(),
          message_type: 'text'
        });

      if (error) throw error;

      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getRoomDisplayName = () => {
    if (!roomInfo) return 'Loading...';
    if (roomInfo.name) return roomInfo.name;
    if (roomInfo.room_type === 'private' && roomInfo.participant_names.length > 0) {
      return roomInfo.participant_names[0];
    }
    return 'Chat Room';
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-bidbreed-purple"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-lg border">
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 border-b bg-gray-50">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center space-x-2">
            {roomInfo?.room_type === 'group' ? (
              <div className="w-8 h-8 bg-bidbreed-purple/10 rounded-full flex items-center justify-center">
                <Users className="w-4 h-4 text-bidbreed-purple" />
              </div>
            ) : (
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-semibold text-sm">
                  {getRoomDisplayName().charAt(0).toUpperCase()}
                </span>
              </div>
            )}
            <h2 className="font-semibold text-gray-900">{getRoomDisplayName()}</h2>
          </div>
        </div>
        <Button variant="ghost" size="sm">
          <MoreVertical className="w-4 h-4" />
        </Button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              isOwn={message.sender_id === user?.id}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t bg-gray-50">
        <div className="flex space-x-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1"
            disabled={sending}
          />
          <Button 
            onClick={sendMessage} 
            disabled={!newMessage.trim() || sending}
            className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChatRoom;
