import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface MyPost {
  id: string;
  title: string | null;
  content: string;
  images: string[] | null;
  tags: string[] | null;
  visibility: 'public' | 'followers' | 'private';
  created_at: string;
  edited_at: string | null;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  content_type: string | null;
  video_url: string | null;
  video_thumbnail: string | null;
}

export const useMyPosts = (userId?: string) => {
  const [posts, setPosts] = useState<MyPost[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchPosts = useCallback(async () => {
    if (!userId) return;
    setIsLoading(true);
    const { data, error } = await supabase
      .from('community_posts')
      .select('id,title,content,images,tags,visibility,created_at,edited_at,likes_count,comments_count,shares_count,content_type,video_url,video_thumbnail')
      .eq('author_id', userId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });
    if (!error) setPosts((data as any) || []);
    setIsLoading(false);
  }, [userId]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  return { posts, isLoading, refresh: fetchPosts };
};
