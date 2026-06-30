import React, { useRef, useState, useEffect, useCallback } from 'react';
import VideoFeedItem, { FeedItem } from './VideoFeedItem';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface VerticalFeedProps {
  items: FeedItem[];
  isLoading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  onLike: (itemId: string) => void;
  onComment: (itemId: string) => void;
  onShare: (itemId: string) => void;
  onSave: (itemId: string) => void;
  onAuthorClick: (authorId: string) => void;
  onWatchProgress?: (itemId: string, duration: number, percentage: number) => void;
  onComplete?: (itemId: string) => void;
  onSkip?: (itemId: string, watchDuration: number) => void;
  onChanged?: () => void;
}

const VerticalFeed: React.FC<VerticalFeedProps> = ({
  items,
  isLoading,
  hasMore,
  onLoadMore,
  onLike,
  onComment,
  onShare,
  onSave,
  onAuthorClick,
  onWatchProgress,
  onComplete,
  onSkip,
  onChanged
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const watchStartTimeRef = useRef<number>(Date.now());

  // Handle scroll snap to detect active item
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const scrollTop = container.scrollTop;
      const itemHeight = container.clientHeight;
      const newIndex = Math.round(scrollTop / itemHeight);
      
      if (newIndex !== activeIndex) {
        // Track skip if watched less than 3 seconds
        const watchDuration = (Date.now() - watchStartTimeRef.current) / 1000;
        if (watchDuration < 3 && items[activeIndex]) {
          onSkip?.(items[activeIndex].id, watchDuration);
        }

        setActiveIndex(newIndex);
        watchStartTimeRef.current = Date.now();

        // Load more when near end
        if (newIndex >= items.length - 3 && hasMore && !isLoading) {
          onLoadMore();
        }
      }
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [activeIndex, items, hasMore, isLoading, onLoadMore, onSkip]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const container = containerRef.current;
      if (!container) return;

      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        const newIndex = Math.min(activeIndex + 1, items.length - 1);
        container.scrollTo({
          top: newIndex * container.clientHeight,
          behavior: 'smooth'
        });
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        const newIndex = Math.max(activeIndex - 1, 0);
        container.scrollTo({
          top: newIndex * container.clientHeight,
          behavior: 'smooth'
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, items.length]);

  if (items.length === 0 && !isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-black">
        <div className="text-center text-white/60 p-8">
          <p className="text-lg font-medium mb-2">No content yet</p>
          <p className="text-sm">Be the first to share something!</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
      style={{ scrollSnapType: 'y mandatory' }}
    >
      {items.map((item, index) => (
        <div 
          key={item.id} 
          className="w-full h-full snap-start snap-always"
        >
          <VideoFeedItem
            item={item}
            isActive={index === activeIndex}
            onLike={onLike}
            onComment={onComment}
            onShare={onShare}
            onSave={onSave}
            onAuthorClick={onAuthorClick}
            onWatchProgress={onWatchProgress}
            onComplete={onComplete}
            onChanged={onChanged}
          />
        </div>
      ))}

      {/* Loading indicator */}
      {isLoading && (
        <div className="w-full h-full snap-start flex items-center justify-center bg-black">
          <Loader2 className="w-8 h-8 text-white animate-spin" />
        </div>
      )}

      {/* End of feed */}
      {!hasMore && items.length > 0 && (
        <div className="w-full py-8 snap-start flex items-center justify-center bg-black">
          <p className="text-white/40 text-sm">You've seen it all!</p>
        </div>
      )}
    </div>
  );
};

export default VerticalFeed;
