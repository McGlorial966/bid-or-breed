import React, { useState } from 'react';
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface EngagementOverlayProps {
  authorName: string;
  authorAvatar?: string;
  authorType?: string;
  title?: string;
  content?: string;
  tags?: string[];
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isLiked: boolean;
  isSaved: boolean;
  onLike: () => void;
  onComment: () => void;
  onShare: () => void;
  onSave: () => void;
  onAuthorClick: () => void;
  onMoreClick?: () => void;
}

const EngagementOverlay: React.FC<EngagementOverlayProps> = ({
  authorName,
  authorAvatar,
  authorType,
  title,
  content,
  tags,
  likesCount,
  commentsCount,
  sharesCount,
  isLiked,
  isSaved,
  onLike,
  onComment,
  onShare,
  onSave,
  onAuthorClick,
  onMoreClick
}) => {
  const [showLikeAnimation, setShowLikeAnimation] = useState(false);

  const handleLike = () => {
    if (!isLiked) {
      setShowLikeAnimation(true);
      setTimeout(() => setShowLikeAnimation(false), 1000);
    }
    onLike();
  };

  const formatCount = (count: number): string => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  return (
    <>
      {/* Double-tap like animation */}
      {showLikeAnimation && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <Heart 
            className="w-32 h-32 text-red-500 animate-ping" 
            fill="currentColor"
          />
        </div>
      )}

      {/* Right side engagement buttons */}
      <div className="absolute right-4 bottom-32 flex flex-col items-center gap-5 z-10">
        {/* Author avatar */}
        <button onClick={onAuthorClick} className="relative mb-2">
          <Avatar className="w-12 h-12 border-2 border-white shadow-lg">
            <AvatarImage src={authorAvatar} alt={authorName} />
            <AvatarFallback className="bg-primary text-primary-foreground">
              {authorName?.charAt(0) || 'U'}
            </AvatarFallback>
          </Avatar>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
            <span className="text-xs text-primary-foreground">+</span>
          </div>
        </button>

        {/* Like button */}
        <button 
          onClick={handleLike}
          className="flex flex-col items-center gap-1"
        >
          <div className={cn(
            "w-12 h-12 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center transition-transform active:scale-90",
            isLiked && "bg-red-500/20"
          )}>
            <Heart 
              className={cn(
                "w-7 h-7 transition-colors",
                isLiked ? "text-red-500" : "text-white"
              )} 
              fill={isLiked ? "currentColor" : "none"}
            />
          </div>
          <span className="text-white text-xs font-semibold drop-shadow-lg">
            {formatCount(likesCount)}
          </span>
        </button>

        {/* Comment button */}
        <button 
          onClick={onComment}
          className="flex flex-col items-center gap-1"
        >
          <div className="w-12 h-12 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center transition-transform active:scale-90">
            <MessageCircle className="w-7 h-7 text-white" />
          </div>
          <span className="text-white text-xs font-semibold drop-shadow-lg">
            {formatCount(commentsCount)}
          </span>
        </button>

        {/* Share button */}
        <button 
          onClick={onShare}
          className="flex flex-col items-center gap-1"
        >
          <div className="w-12 h-12 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center transition-transform active:scale-90">
            <Share2 className="w-7 h-7 text-white" />
          </div>
          <span className="text-white text-xs font-semibold drop-shadow-lg">
            {formatCount(sharesCount)}
          </span>
        </button>

        {/* Save button */}
        <button 
          onClick={onSave}
          className="flex flex-col items-center gap-1"
        >
          <div className={cn(
            "w-12 h-12 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center transition-transform active:scale-90",
            isSaved && "bg-yellow-500/20"
          )}>
            <Bookmark 
              className={cn(
                "w-7 h-7 transition-colors",
                isSaved ? "text-yellow-500" : "text-white"
              )} 
              fill={isSaved ? "currentColor" : "none"}
            />
          </div>
        </button>

        {/* More options */}
        {onMoreClick && (
          <button onClick={onMoreClick}>
            <div className="w-12 h-12 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center">
              <MoreHorizontal className="w-7 h-7 text-white" />
            </div>
          </button>
        )}
      </div>

      {/* Bottom content overlay */}
      <div className="absolute bottom-0 left-0 right-20 p-4 z-10">
        <div className="space-y-2">
          {/* Author info */}
          <button 
            onClick={onAuthorClick}
            className="flex items-center gap-2"
          >
            <span className="text-white font-bold drop-shadow-lg">
              @{authorName?.toLowerCase().replace(/\s+/g, '')}
            </span>
            {authorType === 'breeder' && (
              <span className="px-2 py-0.5 bg-primary/80 text-primary-foreground text-xs rounded-full">
                Breeder
              </span>
            )}
          </button>

          {/* Title */}
          {title && (
            <h3 className="text-white font-semibold text-lg drop-shadow-lg line-clamp-1">
              {title}
            </h3>
          )}

          {/* Content/Caption */}
          {content && (
            <p className="text-white/90 text-sm drop-shadow-lg line-clamp-2">
              {content}
            </p>
          )}

          {/* Tags */}
          {tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {tags.slice(0, 4).map((tag, index) => (
                <span 
                  key={index}
                  className="text-white/80 text-sm drop-shadow-lg"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Gradient overlays for readability */}
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/40 to-transparent pointer-events-none" />
    </>
  );
};

export default EngagementOverlay;
