import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Globe, Users, Lock } from 'lucide-react';
import { usePostMutations, PostVisibility } from '@/hooks/usePostMutations';

interface EditPostModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  post: {
    id: string;
    title?: string | null;
    content: string;
    tags?: string[] | null;
    visibility?: PostVisibility;
  };
  onSaved?: () => void;
}

const EditPostModal: React.FC<EditPostModalProps> = ({ open, onOpenChange, post, onSaved }) => {
  const { updatePost, isWorking } = usePostMutations();
  const [title, setTitle] = useState(post.title || '');
  const [content, setContent] = useState(post.content || '');
  const [tags, setTags] = useState<string[]>(post.tags || []);
  const [newTag, setNewTag] = useState('');
  const [visibility, setVisibility] = useState<PostVisibility>(post.visibility || 'public');

  useEffect(() => {
    setTitle(post.title || '');
    setContent(post.content || '');
    setTags(post.tags || []);
    setVisibility(post.visibility || 'public');
  }, [post]);

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim()) && tags.length < 5) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const handleSave = async () => {
    if (!content.trim()) return;
    const ok = await updatePost(post.id, {
      title: title.trim() || null,
      content: content.trim(),
      tags: tags.length ? tags : null,
      visibility,
    });
    if (ok) {
      onOpenChange(false);
      onSaved?.();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Post</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Input placeholder="Title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} />
          <Textarea value={content} onChange={(e) => setContent(e.target.value)} rows={5} maxLength={1000} />

          <div className="space-y-2">
            <div className="flex gap-2">
              <Input
                placeholder="Add tag"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
              />
              <Button type="button" variant="outline" onClick={addTag}>Add</Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <Badge key={t} variant="secondary" className="flex items-center gap-1">
                    #{t}
                    <X className="h-3 w-3 cursor-pointer" onClick={() => setTags(tags.filter((x) => x !== t))} />
                  </Badge>
                ))}
              </div>
            )}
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

          <div className="flex gap-2 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button className="flex-1" disabled={!content.trim() || isWorking} onClick={handleSave}>
              {isWorking ? 'Saving...' : 'Save changes'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditPostModal;
