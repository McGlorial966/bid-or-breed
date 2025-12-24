import React from 'react';
import { format, isToday, isYesterday } from 'date-fns';
import { Reply, SmilePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AttachmentPreview, { Attachment } from './AttachmentPreview';
import MessageReactions from './MessageReactions';
import ReactionPicker from './ReactionPicker';
import { useMessageReactions } from '@/hooks/useMessageReactions';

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

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  onReply?: (message: Message) => void;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isOwn, onReply }) => {
  const { reactions, toggleReaction } = useMessageReactions(message.id);
  const [showActions, setShowActions] = React.useState(false);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    if (isToday(date)) {
      return format(date, 'HH:mm');
    } else if (isYesterday(date)) {
      return `Yesterday ${format(date, 'HH:mm')}`;
    } else {
      return format(date, 'MMM dd, HH:mm');
    }
  };

  return (
    <div 
      className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-4 group`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className={`flex max-w-xs lg:max-w-md ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar */}
        {!isOwn && (
          <div className="flex-shrink-0 mr-2">
            <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
              <span className="text-xs font-semibold text-muted-foreground">
                {message.sender_name.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
        )}

        <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
          {/* Sender name */}
          {!isOwn && (
            <span className="text-xs text-muted-foreground mb-1 px-3">
              {message.sender_name}
            </span>
          )}

          {/* Reply preview */}
          {message.reply_to && (
            <div className={`text-xs px-3 py-1 mb-1 rounded border-l-2 border-primary ${
              isOwn ? 'bg-white/10 text-white/70' : 'bg-muted text-muted-foreground'
            }`}>
              <span className="font-medium">{message.reply_to.sender_name}</span>
              <p className="truncate max-w-[200px]">{message.reply_to.content}</p>
            </div>
          )}

          {/* Message bubble */}
          <div className="relative">
            <div
              className={`px-4 py-2 rounded-2xl ${
                isOwn
                  ? 'bg-primary text-primary-foreground rounded-br-sm'
                  : 'bg-muted text-foreground rounded-bl-sm'
              }`}
            >
              {message.content && (
                <p className="text-sm whitespace-pre-wrap break-words">
                  {message.content}
                </p>
              )}
              
              {/* Attachments */}
              {message.attachments && message.attachments.length > 0 && (
                <AttachmentPreview attachments={message.attachments} isOwn={isOwn} />
              )}
            </div>

            {/* Quick actions */}
            {showActions && (
              <div className={`absolute top-0 ${isOwn ? 'left-0 -translate-x-full pr-1' : 'right-0 translate-x-full pl-1'} flex items-center gap-1`}>
                <ReactionPicker onSelect={toggleReaction}>
                  <Button variant="ghost" size="icon" className="h-7 w-7">
                    <SmilePlus className="w-4 h-4" />
                  </Button>
                </ReactionPicker>
                {onReply && (
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onReply(message)}>
                    <Reply className="w-4 h-4" />
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Reactions */}
          <MessageReactions 
            reactions={reactions} 
            onToggleReaction={toggleReaction}
            isOwn={isOwn}
          />

          {/* Timestamp */}
          <span className="text-xs text-muted-foreground mt-1 px-3">
            {formatTime(message.created_at)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
