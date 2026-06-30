import React, { useState } from 'react';
import VideoPlayer from './VideoPlayer';
import EngagementOverlay from './EngagementOverlay';
import { cn } from '@/lib/utils';
import PostActionsMenu from '@/components/posts/PostActionsMenu';


export interface FeedItem {
  id: string;
  author_id: string;
  author_name: string;
  author_avatar?: string;
  author_type?: string;
  title?: string;
  content: string;
  images?: string[];
  tags?: string[];
  video_url?: string;
  video_thumbnail?: string;
  video_duration?: number;
  content_type: 'text' | 'image' | 'video';
  likes_count: number;
  comments_count: number;
  shares_count: number;
  created_at: string;
  is_liked?: boolean;
  is_saved?: boolean;
}

interface VideoFeedItemProps {
  item: FeedItem;
  isActive: boolean;
  onLike: (itemId: string) => void;
  onComment: (itemId: string) => void;
  onShare: (itemId: string) => void;
  onSave: (itemId: string) => void;
  onAuthorClick: (authorId: string) => void;
  onWatchProgress?: (itemId: string, duration: number, percentage: number) => void;
  onComplete?: (itemId: string) => void;
  onChanged?: () => void;
}


const VideoFeedItem: React.FC<VideoFeedItemProps> = ({
  item,
  isActive,
  onLike,
  onComment,
  onShare,
  onSave,
  onAuthorClick,
  onWatchProgress,
  onComplete,
  onChanged
}) => {

  const [isLiked, setIsLiked] = useState(item.is_liked || false);
  const [isSaved, setIsSaved] = useState(item.is_saved || false);
  const [localLikesCount, setLocalLikesCount] = useState(item.likes_count);

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLocalLikesCount(prev => isLiked ? prev - 1 : prev + 1);
    onLike(item.id);
  };

  const handleSave = () => {
    setIsSaved(!isSaved);
    onSave(item.id);
  };

  // For image or text content, show as a static card
  if (item.content_type !== 'video') {
    return (
      <div className="relative w-full h-full bg-background flex items-center justify-center snap-start">
        <div 
          className="relative w-full h-full"
          style={{
            backgroundImage: item.images?.[0] ? `url(${item.images[0]})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundColor: item.images?.[0] ? undefined : 'hsl(var(--muted))'
          }}
        >
          {/* Dark overlay for readability */}
          <div className="absolute inset-0 bg-black/30" />
          
          {/* Content in center for text posts */}
          {!item.images?.[0] && (
            <div className="absolute inset-0 flex items-center justify-center p-8">
              <div className="text-center max-w-md">
                {item.title && (
                  <h2 className="text-white text-2xl font-bold mb-4 drop-shadow-lg">
                    {item.title}
                  </h2>
                )}
                <p className="text-white/90 text-lg drop-shadow-lg">
                  {item.content}
                </p>
              </div>
            </div>
          )}

          <EngagementOverlay
            authorName={item.author_name}
            authorAvatar={item.author_avatar}
            authorType={item.author_type}
            title={item.title}
            content={item.content}
            tags={item.tags}
            likesCount={localLikesCount}
            commentsCount={item.comments_count}
            sharesCount={item.shares_count}
            isLiked={isLiked}
            isSaved={isSaved}
            onLike={handleLike}
            onComment={() => onComment(item.id)}
            onShare={() => onShare(item.id)}
            onSave={handleSave}
            onAuthorClick={() => onAuthorClick(item.author_id)}
          />

          <div className="absolute top-4 right-4 z-20">
            <PostActionsMenu
              post={{ id: item.id, author_id: item.author_id, title: item.title, content: item.content, tags: item.tags }}
              onChanged={onChanged}
              trigger={
                <button className="h-9 w-9 rounded-full bg-black/40 backdrop-blur flex items-center justify-center text-white">
                  <span className="sr-only">More</span>
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>
                </button>
              }
            />
          </div>
        </div>
      </div>
    );
  }

  // Video content
  return (
    <div className="relative w-full h-full bg-black snap-start">
      <VideoPlayer
        src={item.video_url!}
        thumbnail={item.video_thumbnail}
        isActive={isActive}
        onWatchProgress={(duration, percentage) => onWatchProgress?.(item.id, duration, percentage)}
        onComplete={() => onComplete?.(item.id)}
        className="w-full h-full"
      />

      <EngagementOverlay
        authorName={item.author_name}
        authorAvatar={item.author_avatar}
        authorType={item.author_type}
        title={item.title}
        content={item.content}
        tags={item.tags}
        likesCount={localLikesCount}
        commentsCount={item.comments_count}
        sharesCount={item.shares_count}
        isLiked={isLiked}
        isSaved={isSaved}
        onLike={handleLike}
        onComment={() => onComment(item.id)}
        onShare={() => onShare(item.id)}
        onSave={handleSave}
        onAuthorClick={() => onAuthorClick(item.author_id)}
      />

      <div className="absolute top-4 right-4 z-20">
        <PostActionsMenu
          post={{ id: item.id, author_id: item.author_id, title: item.title, content: item.content, tags: item.tags }}
          onChanged={onChanged}
          trigger={
            <button className="h-9 w-9 rounded-full bg-black/40 backdrop-blur flex items-center justify-center text-white">
              <span className="sr-only">More</span>
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>
            </button>
          }
        />
      </div>
    </div>
  );
};

export default VideoFeedItem;
