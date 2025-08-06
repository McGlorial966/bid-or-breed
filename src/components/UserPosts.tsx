import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Heart, 
  MessageCircle, 
  Share, 
  MoreHorizontal,
  Send,
  Image as ImageIcon
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow } from 'date-fns';

interface UserPostsProps {
  userId: string;
}

interface Post {
  id: string;
  user_id: string;
  content: string;
  image_urls: string[] | null;
  likes_count: number;
  comments_count: number;
  created_at: string;
  updated_at: string;
  user_profile: {
    full_name: string | null;
    profile_image_url: string | null;
    email: string;
  };
  is_liked: boolean;
}

interface Comment {
  id: string;
  user_id: string;
  post_id: string;
  content: string;
  created_at: string;
  user_profile: {
    full_name: string | null;
    profile_image_url: string | null;
  };
}

const UserPosts: React.FC<UserPostsProps> = ({ userId }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isPosting, setIsPosting] = useState(false);
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());
  const [postComments, setPostComments] = useState<{ [key: string]: Comment[] }>({});
  const [newComment, setNewComment] = useState<{ [key: string]: string }>({});

  const isOwnProfile = user?.id === userId;

  useEffect(() => {
    fetchPosts();
  }, [userId]);

  const fetchPosts = async () => {
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase
        .from('user_posts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Fetch user profile separately
      const { data: userProfile } = await supabase
        .from('profiles')
        .select('full_name, profile_image_url, email')
        .eq('id', userId)
        .single();

      if (error) throw error;

      // Check if current user liked each post
      const postsWithLikes = await Promise.all(
        (data || []).map(async (post) => {
          let isLiked = false;
          if (user) {
            const { data: likeData } = await supabase
              .from('post_likes')
              .select('id')
              .eq('user_id', user.id)
              .eq('post_id', post.id)
              .single();
            isLiked = !!likeData;
          }
          return { 
            ...post, 
            is_liked: isLiked,
            user_profile: userProfile || { full_name: null, profile_image_url: null, email: '' }
          };
        })
      );

      setPosts(postsWithLikes);
    } catch (error) {
      console.error('Error fetching posts:', error);
      toast({
        title: "Error",
        description: "Failed to load posts",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreatePost = async () => {
    if (!user || !newPost.trim()) return;

    setIsPosting(true);
    try {
      const { error } = await supabase
        .from('user_posts')
        .insert({
          user_id: user.id,
          content: newPost.trim()
        });

      if (error) throw error;

      setNewPost('');
      await fetchPosts();
      
      toast({
        title: "Post Created",
        description: "Your post has been published",
      });
    } catch (error) {
      console.error('Error creating post:', error);
      toast({
        title: "Error",
        description: "Failed to create post",
        variant: "destructive",
      });
    } finally {
      setIsPosting(false);
    }
  };

  const handleLike = async (postId: string) => {
    if (!user) return;

    try {
      const post = posts.find(p => p.id === postId);
      if (!post) return;

      if (post.is_liked) {
        // Unlike
        const { error } = await supabase
          .from('post_likes')
          .delete()
          .eq('user_id', user.id)
          .eq('post_id', postId);

        if (error) throw error;

        setPosts(prev => prev.map(p => 
          p.id === postId 
            ? { ...p, likes_count: p.likes_count - 1, is_liked: false }
            : p
        ));
      } else {
        // Like
        const { error } = await supabase
          .from('post_likes')
          .insert({
            user_id: user.id,
            post_id: postId
          });

        if (error) throw error;

        setPosts(prev => prev.map(p => 
          p.id === postId 
            ? { ...p, likes_count: p.likes_count + 1, is_liked: true }
            : p
        ));
      }
    } catch (error) {
      console.error('Error updating like:', error);
      toast({
        title: "Error",
        description: "Failed to update like",
        variant: "destructive",
      });
    }
  };

  const fetchComments = async (postId: string) => {
    try {
      const { data, error } = await supabase
        .from('post_comments')
        .select('*')
        .eq('post_id', postId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const commentsWithProfile = await Promise.all(
        (data || []).map(async (comment) => {
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name, profile_image_url')
            .eq('id', comment.user_id)
            .single();
          
          return {
            ...comment,
            user_profile: profile || { full_name: null, profile_image_url: null }
          };
        })
      );
      
      setPostComments(prev => ({ ...prev, [postId]: commentsWithProfile }));
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const toggleComments = async (postId: string) => {
    const isExpanded = expandedComments.has(postId);
    
    if (isExpanded) {
      setExpandedComments(prev => {
        const newSet = new Set(prev);
        newSet.delete(postId);
        return newSet;
      });
    } else {
      setExpandedComments(prev => new Set(prev).add(postId));
      if (!postComments[postId]) {
        await fetchComments(postId);
      }
    }
  };

  const handleComment = async (postId: string) => {
    if (!user || !newComment[postId]?.trim()) return;

    try {
      const { error } = await supabase
        .from('post_comments')
        .insert({
          user_id: user.id,
          post_id: postId,
          content: newComment[postId].trim()
        });

      if (error) throw error;

      setNewComment(prev => ({ ...prev, [postId]: '' }));
      
      // Update comments count
      setPosts(prev => prev.map(p => 
        p.id === postId 
          ? { ...p, comments_count: p.comments_count + 1 }
          : p
      ));

      // Refresh comments
      await fetchComments(postId);
    } catch (error) {
      console.error('Error creating comment:', error);
      toast({
        title: "Error",
        description: "Failed to create comment",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-bidbreed-purple"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Create New Post - Only for own profile */}
      {isOwnProfile && (
        <Card>
          <CardContent className="p-4">
            <div className="flex space-x-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={user?.user_metadata?.profile_image_url || '/placeholder.svg'} />
                <AvatarFallback>
                  {user?.user_metadata?.full_name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-3">
                <Textarea
                  placeholder="What's on your mind?"
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  className="min-h-[80px] resize-none border-none focus:ring-0 p-0"
                />
                <div className="flex items-center justify-between">
                  <Button variant="ghost" size="sm" className="text-gray-500">
                    <ImageIcon className="h-4 w-4 mr-2" />
                    Photo
                  </Button>
                  <Button 
                    onClick={handleCreatePost}
                    disabled={!newPost.trim() || isPosting}
                    className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple"
                  >
                    {isPosting ? 'Posting...' : 'Post'}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Posts List */}
      {posts.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No Posts Yet</h3>
            <p className="text-gray-500">
              {isOwnProfile ? 'Share your first post!' : 'This user hasn\'t posted anything yet.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        posts.map((post) => (
          <Card key={post.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center space-x-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={post.user_profile.profile_image_url || '/placeholder.svg'} />
                  <AvatarFallback>
                    {post.user_profile.full_name?.charAt(0) || post.user_profile.email?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h4 className="font-semibold">
                    {post.user_profile.full_name || 'User'}
                  </h4>
                  <p className="text-sm text-gray-500">
                    {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                  </p>
                </div>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            
            <CardContent className="py-0">
              <p className="text-gray-800 mb-4">{post.content}</p>
              
              {/* Post Actions */}
              <div className="flex items-center justify-between pt-3 border-t">
                <div className="flex items-center space-x-1 text-sm text-gray-500">
                  <span>{post.likes_count} likes</span>
                  <span>•</span>
                  <span>{post.comments_count} comments</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-4 pt-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleLike(post.id)}
                  className={`flex items-center space-x-1 ${
                    post.is_liked ? 'text-red-500' : 'text-gray-500'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${post.is_liked ? 'fill-current' : ''}`} />
                  <span>Like</span>
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleComments(post.id)}
                  className="flex items-center space-x-1 text-gray-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Comment</span>
                </Button>
                
                <Button variant="ghost" size="sm" className="flex items-center space-x-1 text-gray-500">
                  <Share className="h-4 w-4" />
                  <span>Share</span>
                </Button>
              </div>
              
              {/* Comments Section */}
              {expandedComments.has(post.id) && (
                <div className="mt-4 pt-4 border-t space-y-3">
                  {/* Comment Input */}
                  {user && (
                    <div className="flex space-x-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.user_metadata?.profile_image_url || '/placeholder.svg'} />
                        <AvatarFallback className="text-xs">
                          {user.user_metadata?.full_name?.charAt(0) || user.email?.charAt(0) || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 flex space-x-2">
                        <Textarea
                          placeholder="Write a comment..."
                          value={newComment[post.id] || ''}
                          onChange={(e) => setNewComment(prev => ({ ...prev, [post.id]: e.target.value }))}
                          className="min-h-[60px] resize-none"
                        />
                        <Button
                          onClick={() => handleComment(post.id)}
                          disabled={!newComment[post.id]?.trim()}
                          size="sm"
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  {/* Comments List */}
                  {postComments[post.id]?.map((comment) => (
                    <div key={comment.id} className="flex space-x-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={comment.user_profile.profile_image_url || '/placeholder.svg'} />
                        <AvatarFallback className="text-xs">
                          {comment.user_profile.full_name?.charAt(0) || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="bg-gray-50 rounded-lg p-3">
                          <h5 className="font-semibold text-sm">
                            {comment.user_profile.full_name || 'User'}
                          </h5>
                          <p className="text-sm text-gray-800">{comment.content}</p>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
};

export default UserPosts;