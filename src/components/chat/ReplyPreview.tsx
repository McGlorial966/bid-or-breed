import React from 'react';
import { X, Reply } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ReplyPreviewProps {
  replyTo: {
    id: string;
    content: string;
    sender_name: string;
  };
  onCancel: () => void;
}

const ReplyPreview: React.FC<ReplyPreviewProps> = ({ replyTo, onCancel }) => {
  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-muted/50 border-l-4 border-primary">
      <Reply className="w-4 h-4 text-muted-foreground flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-primary">{replyTo.sender_name}</p>
        <p className="text-sm text-muted-foreground truncate">{replyTo.content}</p>
      </div>
      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onCancel}>
        <X className="w-4 h-4" />
      </Button>
    </div>
  );
};

export default ReplyPreview;
