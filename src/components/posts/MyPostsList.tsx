import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Globe, Users, Lock, MessageCircle, Heart, Share2 } from 'lucide-react';
import { useMyPosts } from '@/hooks/useMyPosts';
import PostActionsMenu from './PostActionsMenu';
import { Skeleton } from '@/components/ui/skeleton';

const visibilityBadge = (v: string) => {
  if (v === 'followers') return <Badge variant="secondary" className="gap-1"><Users className="h-3 w-3" /> Followers</Badge>;
  if (v === 'private') return <Badge variant="secondary" className="gap-1"><Lock className="h-3 w-3" /> Only me</Badge>;
  return <Badge variant="secondary" className="gap-1"><Globe className="h-3 w-3" /> Public</Badge>;
};

interface MyPostsListProps {
  userId?: string;
}

const MyPostsList: React.FC<MyPostsListProps> = ({ userId }) => {
  const { posts, isLoading, refresh } = useMyPosts(userId);

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground">
          You haven't posted anything yet. Create your first post from the feed.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {posts.map((p) => (
        <Card key={p.id}>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  {visibilityBadge(p.visibility)}
                  {p.edited_at && <span className="text-xs text-muted-foreground">Edited</span>}
                  <span className="text-xs text-muted-foreground">
                    {new Date(p.created_at).toLocaleDateString()}
                  </span>
                </div>
                {p.title && <h4 className="font-semibold truncate">{p.title}</h4>}
                <p className="text-sm text-muted-foreground line-clamp-3 whitespace-pre-wrap">{p.content}</p>
              </div>
              <PostActionsMenu
                post={{
                  id: p.id,
                  author_id: userId!,
                  title: p.title,
                  content: p.content,
                  tags: p.tags,
                  visibility: p.visibility,
                }}
                onChanged={refresh}
              />
            </div>
            {p.images && p.images.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {p.images.slice(0, 3).map((img) => (
                  <img key={img} src={img} alt="" className="h-24 w-full object-cover rounded" />
                ))}
              </div>
            )}
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Heart className="h-3 w-3" /> {p.likes_count}</span>
              <span className="flex items-center gap-1"><MessageCircle className="h-3 w-3" /> {p.comments_count}</span>
              <span className="flex items-center gap-1"><Share2 className="h-3 w-3" /> {p.shares_count}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default MyPostsList;
