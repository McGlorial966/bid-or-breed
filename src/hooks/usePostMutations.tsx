import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export type PostVisibility = 'public' | 'followers' | 'private';

export interface UpdatePostInput {
  title?: string | null;
  content?: string;
  tags?: string[] | null;
  images?: string[] | null;
  visibility?: PostVisibility;
}

export const usePostMutations = () => {
  const { toast } = useToast();
  const [isWorking, setIsWorking] = useState(false);

  const updatePost = async (postId: string, input: UpdatePostInput) => {
    setIsWorking(true);
    try {
      const { error } = await supabase
        .from('community_posts')
        .update(input)
        .eq('id', postId);
      if (error) throw error;
      toast({ title: 'Post updated' });
      return true;
    } catch (e: any) {
      toast({ title: 'Update failed', description: e.message, variant: 'destructive' });
      return false;
    } finally {
      setIsWorking(false);
    }
  };

  const deletePost = async (postId: string) => {
    setIsWorking(true);
    try {
      // Soft delete: keeps aggregates and references intact.
      const { error } = await supabase
        .from('community_posts')
        .update({ deleted_at: new Date().toISOString(), status: 'deleted' })
        .eq('id', postId);
      if (error) throw error;
      toast({ title: 'Post deleted' });
      return true;
    } catch (e: any) {
      toast({ title: 'Delete failed', description: e.message, variant: 'destructive' });
      return false;
    } finally {
      setIsWorking(false);
    }
  };

  const reportPost = async (postId: string, reporterId: string, reason: string, details?: string) => {
    setIsWorking(true);
    try {
      const { error } = await supabase
        .from('post_reports' as any)
        .insert({ post_id: postId, reporter_id: reporterId, reason, details });
      if (error) throw error;
      toast({ title: 'Report submitted', description: 'Our team will review this post.' });
      return true;
    } catch (e: any) {
      toast({ title: 'Report failed', description: e.message, variant: 'destructive' });
      return false;
    } finally {
      setIsWorking(false);
    }
  };

  const hidePost = async (postId: string, userId: string) => {
    try {
      await supabase
        .from('seen_posts')
        .upsert({ user_id: userId, post_id: postId }, { onConflict: 'user_id,post_id', ignoreDuplicates: true });
      toast({ title: 'Hidden', description: "You won't see this post again." });
      return true;
    } catch {
      return false;
    }
  };

  return { updatePost, deletePost, reportPost, hidePost, isWorking };
};
