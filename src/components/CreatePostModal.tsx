import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Camera, X, Image as ImageIcon, Video, MapPin, Globe, Users, Lock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { uploadPostImages } from '@/lib/uploadPostImages';
import type { PostVisibility } from '@/hooks/usePostMutations';

interface CreatePostModalProps {
  onCreatePost: (post: any) => void;
  children: React.ReactNode;
}

const CreatePostModal: React.FC<CreatePostModalProps> = ({ onCreatePost, children }) => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [location, setLocation] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [visibility, setVisibility] = useState<PostVisibility>('public');
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim()) {
      toast({ title: 'Content Required', description: 'Please enter some content.', variant: 'destructive' });
      return;
    }
    if (!user) {
      toast({ title: 'Sign in required', variant: 'destructive' });
      return;
    }

    setIsUploading(true);
    let imageUrls: string[] = [];
    try {
      const images = attachments.filter((f) => f.type.startsWith('image/'));
      if (images.length > 0) {
        imageUrls = await uploadPostImages(images, user.id);
      }
    } catch (err: any) {
      setIsUploading(false);
      toast({ title: 'Upload failed', description: err.message, variant: 'destructive' });
      return;
    }
    setIsUploading(false);

    const newPost = {
      title: title.trim() || undefined,
      content: content.trim(),
      tags,
      location: location.trim() || undefined,
      visibility,
      attachments: imageUrls.map((url) => ({ type: 'image', url, name: url })),
    };

    onCreatePost(newPost);

    setContent(''); setTitle(''); setTags([]); setLocation(''); setAttachments([]); setVisibility('public');
    setIsOpen(false);
  };

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim()) && tags.length < 5) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (attachments.length + files.length > 3) {
      toast({ title: 'Too Many Files', description: 'Up to 3 files per post.', variant: 'destructive' });
      return;
    }
    setAttachments([...attachments, ...files]);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Post</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input placeholder="Post title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} />
          <Textarea
            placeholder="What's on your mind? Share your pet stories, tips, or questions..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            maxLength={1000}
            required
          />

          <div className="space-y-2">
            <div className="flex gap-2">
              <Input
                placeholder="Add tags (e.g., dogs, training)"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                className="flex-1"
              />
              <Button type="button" onClick={addTag} variant="outline" size="sm">Add</Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                    #{tag}
                    <X className="h-3 w-3 cursor-pointer hover:text-red-500" onClick={() => setTags(tags.filter((t) => t !== tag))} />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input placeholder="Add location (optional)" value={location} onChange={(e) => setLocation(e.target.value)} className="pl-10" />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Audience</label>
            <Select value={visibility} onValueChange={(v) => setVisibility(v as PostVisibility)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="public"><div className="flex items-center gap-2"><Globe className="h-4 w-4" /> Public</div></SelectItem>
                <SelectItem value="followers"><div className="flex items-center gap-2"><Users className="h-4 w-4" /> Followers only</div></SelectItem>
                <SelectItem value="private"><div className="flex items-center gap-2"><Lock className="h-4 w-4" /> Only me</div></SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex gap-2">
              <input type="file" id="file-upload" accept="image/*" multiple onChange={handleFileSelect} className="hidden" />
              <label htmlFor="file-upload">
                <Button type="button" variant="outline" size="sm" asChild>
                  <span className="cursor-pointer flex items-center gap-2">
                    <Camera className="h-4 w-4" /> Add Photos
                  </span>
                </Button>
              </label>
              <span className="text-sm text-muted-foreground self-center">Up to 3 images</span>
            </div>

            {attachments.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {attachments.map((file, index) => (
                  <div key={index} className="relative">
                    <div className="aspect-square bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                      {file.type.startsWith('image/') ? (
                        <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <Video className="h-8 w-8 text-muted-foreground" />
                      )}
                    </div>
                    <Button
                      type="button" size="sm" variant="destructive"
                      className="absolute -top-2 -right-2 rounded-full h-6 w-6 p-0"
                      onClick={() => setAttachments(attachments.filter((_, i) => i !== index))}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="text-right">
            <span className={`text-sm ${content.length > 900 ? 'text-red-500' : 'text-muted-foreground'}`}>{content.length}/1000</span>
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" className="flex-1" disabled={!content.trim() || isUploading}>
              {isUploading ? 'Uploading...' : 'Share Post'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreatePostModal;
