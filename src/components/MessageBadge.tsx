import React, { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

interface MessageBadgeProps {
  className?: string;
  iconClassName?: string;
  showLabel?: boolean;
  label?: string;
  variant?: 'default' | 'header';
}

const MessageBadge: React.FC<MessageBadgeProps> = ({ 
  className, 
  iconClassName,
  showLabel = false,
  label = 'Messages',
  variant = 'default'
}) => {
  const { user, isAuthenticated } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      setUnreadCount(0);
      return;
    }

    const fetchUnreadCount = async () => {
      try {
        // Get all rooms the user is a participant in
        const { data: rooms, error: roomsError } = await supabase
          .from('chat_participants')
          .select('room_id, last_read_at')
          .eq('user_id', user.id)
          .eq('is_active', true);

        if (roomsError || !rooms?.length) {
          setUnreadCount(0);
          return;
        }

        // Count unread messages across all rooms
        let totalUnread = 0;
        for (const room of rooms) {
          const { count, error } = await supabase
            .from('chat_messages')
            .select('*', { count: 'exact', head: true })
            .eq('room_id', room.room_id)
            .neq('sender_id', user.id)
            .eq('is_deleted', false)
            .gt('created_at', room.last_read_at || '1970-01-01');

          if (!error && count) {
            totalUnread += count;
          }
        }

        setUnreadCount(totalUnread);
      } catch (error) {
        console.error('Error fetching unread count:', error);
      }
    };

    fetchUnreadCount();

    // Subscribe to new messages for real-time updates
    const channel = supabase
      .channel('message-badge-updates')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages'
        },
        (payload) => {
          // If new message is not from current user, increment count
          if (payload.new.sender_id !== user.id) {
            setUnreadCount(prev => prev + 1);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, isAuthenticated]);

  if (variant === 'header') {
    return (
      <div className={cn("relative", className)}>
        <MessageCircle className={cn("w-5 h-5 text-white", iconClassName)} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center font-medium">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={cn("relative flex flex-col items-center", className)}>
      <div className="relative">
        <MessageCircle size={20} className={cn("mb-1", iconClassName)} />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center font-medium">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </div>
      {showLabel && <span className="text-xs font-medium">{label}</span>}
    </div>
  );
};

export default MessageBadge;
