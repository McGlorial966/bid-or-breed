import React, { useState } from 'react';
import { Plus, Video, Image, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface CreateContentFABProps {
  onCreatePost: () => void;
  onCreateVideo: () => void;
}

const CreateContentFAB: React.FC<CreateContentFABProps> = ({
  onCreatePost,
  onCreateVideo
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button className="fixed bottom-24 right-4 z-30 w-14 h-14 rounded-full bg-gradient-to-r from-primary to-primary/80 shadow-lg flex items-center justify-center transition-transform hover:scale-110 active:scale-95">
          <Plus className="w-7 h-7 text-primary-foreground" />
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Content</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-4">
          <button
            onClick={() => {
              setIsOpen(false);
              onCreateVideo();
            }}
            className="flex flex-col items-center gap-3 p-6 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 hover:border-primary/40 transition-colors"
          >
            <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center">
              <Video className="w-7 h-7 text-primary" />
            </div>
            <div className="text-center">
              <p className="font-semibold">Video</p>
              <p className="text-xs text-muted-foreground">Record or upload</p>
            </div>
          </button>

          <button
            onClick={() => {
              setIsOpen(false);
              onCreatePost();
            }}
            className="flex flex-col items-center gap-3 p-6 rounded-xl bg-gradient-to-br from-secondary/10 to-secondary/5 border border-secondary/20 hover:border-secondary/40 transition-colors"
          >
            <div className="w-14 h-14 rounded-full bg-secondary/20 flex items-center justify-center">
              <Image className="w-7 h-7 text-secondary-foreground" />
            </div>
            <div className="text-center">
              <p className="font-semibold">Post</p>
              <p className="text-xs text-muted-foreground">Photo or text</p>
            </div>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateContentFAB;
