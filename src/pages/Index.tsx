import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FeedHeader from '@/components/feed/FeedHeader';
import MobileNavbar from '@/components/MobileNavbar';
import VerticalFeed from '@/components/feed/VerticalFeed';
import VideoUploadModal from '@/components/feed/VideoUploadModal';
import CreatePostModal from '@/components/CreatePostModal';
import CreateContentFAB from '@/components/feed/CreateContentFAB';
import { useFYPAlgorithm } from '@/hooks/useFYPAlgorithm';
import { useVideoInteraction } from '@/hooks/useVideoInteraction';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'foryou' | 'following' | 'trending'>('foryou');
  const [showVideoUpload, setShowVideoUpload] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);

  const {
    items,
    isLoading,
    hasMore,
    changeFeedType,
    loadMore,
    refresh
  } = useFYPAlgorithm();

  const {
    likePost,
    sharePost,
    savePost,
    logWatchProgress,
    logSkip
  } = useVideoInteraction();

  // Load feed on mount and tab change
  useEffect(() => {
    changeFeedType(activeTab);
  }, [activeTab]);

  const handleTabChange = (tab: 'foryou' | 'following' | 'trending') => {
    setActiveTab(tab);
  };

  const handleLike = async (itemId: string) => {
    await likePost(itemId);
  };

  const handleComment = (itemId: string) => {
    toast({
      title: "Comments coming soon",
      description: "This feature is under development"
    });
  };

  const handleShare = async (itemId: string) => {
    await sharePost(itemId);
  };

  const handleSave = async (itemId: string) => {
    await savePost(itemId);
  };

  const handleAuthorClick = (authorId: string) => {
    navigate(`/profile/${authorId}`);
  };

  const handleWatchProgress = (itemId: string, duration: number, percentage: number) => {
    logWatchProgress(itemId, duration, percentage);
  };

  const handleComplete = (itemId: string) => {
    logWatchProgress(itemId, 0, 100);
  };

  const handleSkip = (itemId: string, watchDuration: number) => {
    logSkip(itemId, watchDuration);
  };

  const handleCreatePost = async (post: any) => {
    if (!user) return;

    try {
      const imageUrls: string[] = (post.attachments || [])
        .filter((a: any) => a.type === 'image')
        .map((a: any) => a.url);

      await supabase.from('community_posts').insert({
        author_id: user.id,
        title: post.title || 'New Post',
        content: post.content,
        category: 'general',
        tags: post.tags?.length > 0 ? post.tags : null,
        images: imageUrls.length > 0 ? imageUrls : null,
        content_type: imageUrls.length > 0 ? 'image' : 'text',
        visibility: post.visibility || 'public',
        status: 'published'
      } as any);

      toast({ title: "Post created!", description: "Your post is now live" });
      refresh();
    } catch (error) {
      console.error('Error creating post:', error);
      toast({ title: "Failed to create post", variant: "destructive" });
    }
  };

  const requireAuth = () => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to create content",
        variant: "destructive"
      });
      navigate('/login');
      return false;
    }
    return true;
  };

  const handleCreateClick = () => {
    if (!requireAuth()) return;
    setShowCreatePost(true);
  };

  const handleCreateVideoClick = () => {
    if (!requireAuth()) return;
    setShowVideoUpload(true);
  };

  return (
    <div className="h-screen w-full bg-background overflow-hidden relative">
      {/* Header */}
      <FeedHeader activeTab={activeTab} onTabChange={handleTabChange} />

      {/* Main Feed */}
      <VerticalFeed
        items={items}
        isLoading={isLoading}
        hasMore={hasMore}
        onLoadMore={loadMore}
        onLike={handleLike}
        onComment={handleComment}
        onShare={handleShare}
        onSave={handleSave}
        onAuthorClick={handleAuthorClick}
        onWatchProgress={handleWatchProgress}
        onComplete={handleComplete}
        onSkip={handleSkip}
        onChanged={refresh}
      />

      {/* Create Content FAB */}
      <CreateContentFAB
        onCreatePost={handleCreateClick}
        onCreateVideo={handleCreateVideoClick}
      />

      {/* Bottom Navigation */}
      <MobileNavbar />

      {/* Video Upload Modal */}
      <VideoUploadModal
        isOpen={showVideoUpload}
        onClose={() => setShowVideoUpload(false)}
        onSuccess={refresh}
      />

      {/* Create Post Modal */}
      <CreatePostModal onCreatePost={handleCreatePost}>
        <span className="hidden" />
      </CreatePostModal>
      
      {showCreatePost && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-background rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <CreatePostModal onCreatePost={(post) => {
              handleCreatePost(post);
              setShowCreatePost(false);
            }}>
              <div className="p-6">
                <button 
                  onClick={() => setShowCreatePost(false)}
                  className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
                >
                  ✕
                </button>
              </div>
            </CreatePostModal>
          </div>
        </div>
      )}
    </div>
  );
};

export default Index;
