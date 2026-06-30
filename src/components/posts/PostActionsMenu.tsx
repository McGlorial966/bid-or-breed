import React, { useState } from 'react';
import { MoreHorizontal, Edit, Trash2, Flag, EyeOff, UserMinus, Globe, Users, Lock } from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { usePostMutations, PostVisibility } from '@/hooks/usePostMutations';
import { supabase } from '@/integrations/supabase/client';
import EditPostModal from './EditPostModal';
import { useToast } from '@/hooks/use-toast';

interface PostActionsMenuProps {
  post: {
    id: string;
    author_id: string;
    title?: string | null;
    content: string;
    tags?: string[] | null;
    visibility?: PostVisibility;
  };
  onChanged?: () => void;
  trigger?: React.ReactNode;
}

const PostActionsMenu: React.FC<PostActionsMenuProps> = ({ post, onChanged, trigger }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { deletePost, reportPost, hidePost, updatePost } = usePostMutations();
  const isOwner = user?.id === post.author_id;
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const handleDelete = async () => {
    const ok = await deletePost(post.id);
    setConfirmDelete(false);
    if (ok) onChanged?.();
  };

  const handleUnfollow = async () => {
    if (!user) return;
    await supabase.from('user_follows').delete().eq('follower_id', user.id).eq('following_id', post.author_id);
    toast({ title: 'Unfollowed' });
    onChanged?.();
  };

  const handleHide = async () => {
    if (!user) return;
    const ok = await hidePost(post.id, user.id);
    if (ok) onChanged?.();
  };

  const handleReport = async () => {
    if (!user) return;
    await reportPost(post.id, user.id, 'inappropriate');
  };

  const changeVisibility = async (v: PostVisibility) => {
    const ok = await updatePost(post.id, { visibility: v });
    if (ok) onChanged?.();
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          {trigger ?? (
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          {isOwner ? (
            <>
              <DropdownMenuItem onClick={() => setEditOpen(true)}>
                <Edit className="h-4 w-4 mr-2" /> Edit post
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => changeVisibility('public')}>
                <Globe className="h-4 w-4 mr-2" /> Make public
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => changeVisibility('followers')}>
                <Users className="h-4 w-4 mr-2" /> Followers only
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => changeVisibility('private')}>
                <Lock className="h-4 w-4 mr-2" /> Only me
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive" onClick={() => setConfirmDelete(true)}>
                <Trash2 className="h-4 w-4 mr-2" /> Delete post
              </DropdownMenuItem>
            </>
          ) : (
            <>
              <DropdownMenuItem onClick={handleHide}>
                <EyeOff className="h-4 w-4 mr-2" /> Hide this post
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleUnfollow}>
                <UserMinus className="h-4 w-4 mr-2" /> Unfollow author
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleReport}>
                <Flag className="h-4 w-4 mr-2" /> Report
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {isOwner && (
        <EditPostModal
          open={editOpen}
          onOpenChange={setEditOpen}
          post={post}
          onSaved={onChanged}
        />
      )}

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this post?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the post from your profile and the feed. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default PostActionsMenu;
