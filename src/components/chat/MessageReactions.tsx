import React from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface Reaction {
  emoji: string;
  count: number;
  users: string[];
  hasReacted: boolean;
}

interface MessageReactionsProps {
  reactions: Reaction[];
  onToggleReaction: (emoji: string) => void;
  isOwn?: boolean;
}

const MessageReactions: React.FC<MessageReactionsProps> = ({
  reactions,
  onToggleReaction,
  isOwn = false,
}) => {
  if (reactions.length === 0) return null;

  return (
    <div className={`flex flex-wrap gap-1 mt-1 ${isOwn ? 'justify-end' : 'justify-start'}`}>
      {reactions.map((reaction) => (
        <Tooltip key={reaction.emoji}>
          <TooltipTrigger asChild>
            <button
              onClick={() => onToggleReaction(reaction.emoji)}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs transition-colors ${
                reaction.hasReacted
                  ? 'bg-primary/20 border border-primary/40'
                  : 'bg-muted hover:bg-muted/80 border border-transparent'
              }`}
            >
              <span>{reaction.emoji}</span>
              <span className="text-foreground font-medium">{reaction.count}</span>
            </button>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-xs">{reaction.users.slice(0, 5).join(', ')}</p>
            {reaction.users.length > 5 && (
              <p className="text-xs text-muted-foreground">
                and {reaction.users.length - 5} more
              </p>
            )}
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
};

export default MessageReactions;
