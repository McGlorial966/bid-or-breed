import React, { useEffect, useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { ArrowLeft, Send, MoreVertical, Users, Paperclip, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import MessageBubble from './MessageBubble';
import ReplyPreview from './ReplyPreview';
import ChatAttachmentUploader from './ChatAttachmentUploader';
import GroupSettings from './GroupSettings';
import type { Attachment } from './AttachmentPreview';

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
  attachments?: Attachment[];
  reply_to?: {
    id: string;
    content: string;
    sender_name: string;
  };
}

interface RoomInfo {
  id: string;
  name: string | null;
  room_type: string;
  participant_names: string[];
  participant_count: number;
}

const ChatRoom: React.FC<ChatRoomProps> = ({ roomId, onBack }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [roomInfo, setRoomInfo] = useState<RoomInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const [showGroupSettings, setShowGroupSettings] = useState(false);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [pendingAttachments, setPendingAttachments] = useState<Attachment[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user || !roomId) return;

    fetchRoomInfo();
    fetchMessages();
    markAsRead();

    const channel = supabase
      .channel(`chat-room-${roomId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `room_id=eq.${roomId}`
      }, () => {
        fetchMessages();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, roomId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const markAsRead = async () => {
    try {
      await supabase.rpc('mark_messages_read', { room_id_param: roomId });
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  };

  const fetchRoomInfo = async () => {
    try {
      const { data: roomData, error: roomError } = await (supabase as any)
        .from('chat_rooms')
        .select('id, name, room_type')
        .eq('id', roomId)
        .single();

      if (roomError) throw roomError;

      const { data: participantIds } = await (supabase as any)
        .from('chat_participants')
        .select('user_id')
        .eq('room_id', roomId)
        .eq('is_active', true);

      let participantNames: string[] = [];
      const otherParticipantIds = participantIds?.filter((p: any) => p.user_id !== user?.id) || [];
      
      if (otherParticipantIds.length > 0) {
        const { data: participantProfiles } = await (supabase as any)
          .from('profiles')
          .select('full_name')
          .in('id', otherParticipantIds.map((p: any) => p.user_id));

        participantNames = participantProfiles?.map((p: any) => p.full_name).filter(Boolean) || [];
      }

      setRoomInfo({
        ...roomData,
        participant_names: participantNames,
        participant_count: participantIds?.length || 0
      });
    } catch (error) {
      console.error('Error fetching room info:', error);
    }
  };

  const fetchMessages = async () => {
    try {
      const { data: messagesData, error } = await (supabase as any)
        .from('chat_messages')
        .select('id, content, sender_id, created_at, message_type, attachments, reply_to_id')
        .eq('room_id', roomId)
        .eq('is_deleted', false)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const senderIds = [...new Set(messagesData.map((msg: any) => msg.sender_id))];
      const { data: senderProfiles } = await (supabase as any)
        .from('profiles')
        .select('id, full_name, profile_image_url')
        .in('id', senderIds);

      const senderProfileMap = new Map();
      senderProfiles?.forEach((profile: any) => {
        senderProfileMap.set(profile.id, profile);
      });

      // Build message map for replies
      const messageMap = new Map();
      messagesData.forEach((msg: any) => {
        messageMap.set(msg.id, msg);
      });

      const formattedMessages = messagesData.map((msg: any) => {
        const senderProfile = senderProfileMap.get(msg.sender_id);
        let replyTo = undefined;
        
        if (msg.reply_to_id) {
          const replyMsg = messageMap.get(msg.reply_to_id);
          if (replyMsg) {
            const replySender = senderProfileMap.get(replyMsg.sender_id);
            replyTo = {
              id: replyMsg.id,
              content: replyMsg.content,
              sender_name: replySender?.full_name || 'Unknown'
            };
          }
        }

        return {
          id: msg.id,
          content: msg.content,
          sender_id: msg.sender_id,
          sender_name: senderProfile?.full_name || 'Unknown User',
          sender_avatar: senderProfile?.profile_image_url,
          created_at: msg.created_at,
          message_type: msg.message_type,
          attachments: msg.attachments || [],
          reply_to: replyTo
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
    if ((!newMessage.trim() && pendingAttachments.length === 0) || !user || sending) return;

    setSending(true);
    try {
      const { error } = await (supabase as any)
        .from('chat_messages')
        .insert({
          room_id: roomId,
          sender_id: user.id,
          content: newMessage.trim(),
          message_type: pendingAttachments.length > 0 ? 'attachment' : 'text',
          attachments: pendingAttachments.length > 0 ? pendingAttachments : [],
          reply_to_id: replyTo?.id || null
        });

      if (error) throw error;

      setNewMessage('');
      setPendingAttachments([]);
      setReplyTo(null);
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

  const handleAttachmentUpload = (attachments: Attachment[]) => {
    setPendingAttachments(attachments);
    setShowAttachments(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[600px] bg-card rounded-lg border">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-muted/50">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center space-x-2">
            {roomInfo?.room_type === 'group' ? (
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                <Users className="w-4 h-4 text-primary" />
              </div>
            ) : (
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                <span className="text-primary font-semibold text-sm">
                  {getRoomDisplayName().charAt(0).toUpperCase()}
                </span>
              </div>
            )}
            <div>
              <h2 className="font-semibold text-foreground">{getRoomDisplayName()}</h2>
              {roomInfo?.room_type === 'group' && (
                <p className="text-xs text-muted-foreground">{roomInfo.participant_count} members</p>
              )}
            </div>
          </div>
        </div>
        {roomInfo?.room_type === 'group' && (
          <Button variant="ghost" size="sm" onClick={() => setShowGroupSettings(true)}>
            <Settings className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-muted-foreground mt-8">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              isOwn={message.sender_id === user?.id}
              onReply={setReplyTo}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Attachment Uploader */}
      {showAttachments && (
        <div className="p-4 border-t">
          <ChatAttachmentUploader
            onUploadComplete={handleAttachmentUpload}
            onClose={() => setShowAttachments(false)}
          />
        </div>
      )}

      {/* Reply Preview */}
      {replyTo && (
        <ReplyPreview
          replyTo={{
            id: replyTo.id,
            content: replyTo.content,
            sender_name: replyTo.sender_name
          }}
          onCancel={() => setReplyTo(null)}
        />
      )}

      {/* Input */}
      <div className="p-4 border-t bg-muted/50">
        <div className="flex space-x-2">
          <Button variant="ghost" size="icon" onClick={() => setShowAttachments(!showAttachments)}>
            <Paperclip className="w-4 h-4" />
          </Button>
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1"
            disabled={sending}
          />
          <Button onClick={sendMessage} disabled={(!newMessage.trim() && pendingAttachments.length === 0) || sending}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Group Settings */}
      {roomInfo?.room_type === 'group' && (
        <GroupSettings
          open={showGroupSettings}
          onClose={() => setShowGroupSettings(false)}
          roomId={roomId}
          onLeave={onBack}
        />
      )}
    </div>
  );
};

export default ChatRoom;
