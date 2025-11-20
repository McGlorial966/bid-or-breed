import React, { useState, useEffect } from 'react';
import { Plus, Camera, Users, Heart, MessageCircle, Share2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useDropzone } from 'react-dropzone';

interface Post {
  id: string;
  author_id: string;
  title: string;
  content: string;
  images: string[] | null;
  tags: string[] | null;
  category: string;
  likes_count: number | null;
  comments_count: number | null;
  created_at: string;
  author?: {
    id?: string;
    full_name: string | null;
    profile_image_url: string | null;
    account_type: string | null;
  } | null;
}

const EnhancedCommunityFeed = () => {
  const { user, profile, isAuthenticated } = useAuth();
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [postContent, setPostContent] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    fetchPosts();
    if (user) {
      fetchLikedPosts();
    }
  }, [user]);

  const fetchPosts = async () => {
    try {
      setIsLoading(true);
      const { data: postsData, error } = await supabase
        .from('community_posts')
        .select('*')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;

      // Fetch author profiles separately
      const authorIds = [...new Set(postsData?.map(p => p.author_id) || [])];
      const { data: authorsData } = await supabase
        .from('profiles')
        .select('id, full_name, profile_image_url, account_type')
        .in('id', authorIds);

      // Combine data
      const authorsMap = new Map(authorsData?.map(a => [a.id!, a]) || []);
      const combinedPosts = postsData?.map(post => ({
        ...post,
        author: authorsMap.get(post.author_id) || null
      })) || [];

      setPosts(combinedPosts);
    } catch (error) {
      console.error('Error fetching posts:', error);
      toast.error('Failed to load posts');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLikedPosts = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('community_likes')
        .select('target_id')
        .eq('user_id', user.id)
        .eq('target_type', 'post');

      if (error) throw error;

      const likedPostIds = new Set(data?.map(like => like.target_id) || []);
      setLikedPosts(likedPostIds);
    } catch (error) {
      console.error('Error fetching liked posts:', error);
    }
  };

  const uploadImages = async (): Promise<string[]> => {
    if (uploadedImages.length === 0) return [];

    const imageUrls: string[] = [];

    for (const file of uploadedImages) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user!.id}/${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('community-posts')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('community-posts')
        .getPublicUrl(fileName);

      imageUrls.push(publicUrl);
    }

    return imageUrls;
  };

  const handleCreatePost = async () => {
    if (!postContent.trim() || !user || !profile) return;

    try {
      setIsUploading(true);

      // Upload images first
      const imageUrls = await uploadImages();

      const { data: postData, error } = await supabase
        .from('community_posts')
        .insert({
          author_id: user.id,
          title: '',
          content: postContent.trim(),
          images: imageUrls.length > 0 ? imageUrls : null,
          category: 'general',
          status: 'published'
        })
        .select()
        .single();

      if (error) throw error;

      // Add author data to new post
      const newPost: Post = {
        ...postData,
        author: {
          id: user.id,
          full_name: profile.full_name,
          profile_image_url: profile.profile_image_url,
          account_type: profile.account_type
        }
      };

      setPosts(prevPosts => [newPost, ...prevPosts]);
      setPostContent('');
      setUploadedImages([]);
      setShowCreatePost(false);
      toast.success('Post created successfully!');
    } catch (error) {
      console.error('Error creating post:', error);
      toast.error('Failed to create post');
    } finally {
      setIsUploading(false);
    }
  };

  const handleLikePost = async (postId: string) => {
    if (!user) {
      toast.error('Please sign in to like posts');
      return;
    }

    const isLiked = likedPosts.has(postId);

    try {
      if (isLiked) {
        const { error } = await supabase
          .from('community_likes')
          .delete()
          .eq('user_id', user.id)
          .eq('target_id', postId)
          .eq('target_type', 'post');

        if (error) throw error;

        setLikedPosts(prev => {
          const newSet = new Set(prev);
          newSet.delete(postId);
          return newSet;
        });

        setPosts(prev => prev.map(post => 
          post.id === postId 
            ? { ...post, likes_count: (post.likes_count || 0) - 1 }
            : post
        ));
      } else {
        const { error } = await supabase
          .from('community_likes')
          .insert({
            user_id: user.id,
            target_id: postId,
            target_type: 'post'
          });

        if (error) throw error;

        setLikedPosts(prev => new Set([...prev, postId]));

        setPosts(prev => prev.map(post => 
          post.id === postId 
            ? { ...post, likes_count: (post.likes_count || 0) + 1 }
            : post
        ));
      }
    } catch (error) {
      console.error('Error toggling like:', error);
      toast.error('Failed to update like');
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp', '.gif']
    },
    maxFiles: 3,
    maxSize: 5242880,
    onDrop: (acceptedFiles) => {
      setUploadedImages(prev => [...prev, ...acceptedFiles].slice(0, 3));
    }
  });

  const getAccountTypeBadge = (accountType: string | null) => {
    const colors = {
      'general_user': 'bg-gray-100 text-gray-700',
      'bidder': 'bg-blue-100 text-blue-700',
      'breeder': 'bg-green-100 text-green-700'
    };
    return colors[accountType as keyof typeof colors] || colors.general_user;
  };

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const created = new Date(dateString);
    const diffTime = Math.abs(now.getTime() - created.getTime());
    const diffMinutes = Math.ceil(diffTime / (1000 * 60));
    
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return created.toLocaleDateString();
  };

  return (
    <div className="space-y-4">
      {isAuthenticated && (
        <Card className="border-2 border-dashed border-gray-200 hover:border-primary transition-colors">
          <CardContent className="p-4">
            {!showCreatePost ? (
              <button
                onClick={() => setShowCreatePost(true)}
                className="w-full flex items-center gap-3 text-left text-gray-600 hover:text-primary transition-colors"
              >
                <Avatar className="w-10 h-10">
                  <AvatarImage src={profile?.profile_image_url || ''} />
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {profile?.full_name?.charAt(0) || user?.email?.charAt(0)?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium">What's on your mind?</p>
                  <p className="text-sm text-muted-foreground">Share something with the community...</p>
                </div>
                <Plus className="h-5 w-5 text-primary" />
              </button>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={profile?.profile_image_url || ''} />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {profile?.full_name?.charAt(0) || user?.email?.charAt(0)?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <Textarea
                      placeholder="Share your thoughts, ask questions, or show off your pets..."
                      value={postContent}
                      onChange={(e) => setPostContent(e.target.value)}
                      className="border-0 resize-none focus:ring-0 p-0 text-base"
                      rows={3}
                    />
                  </div>
                </div>
                
                {uploadedImages.length < 3 && (
                  <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
                      isDragActive ? 'border-primary bg-primary/5' : 'border-gray-300 hover:border-primary'
                    }`}
                  >
                    <input {...getInputProps()} />
                    <Camera className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                    <p className="text-sm text-gray-600">
                      {isDragActive ? 'Drop images here' : 'Drag & drop images or click to select'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Up to 3 images, 5MB each</p>
                  </div>
                )}

                {uploadedImages.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {uploadedImages.map((file, index) => (
                      <div key={index} className="relative aspect-square">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`Upload ${index + 1}`}
                          className="w-full h-full object-cover rounded-lg"
                        />
                        <Button
                          size="sm"
                          variant="destructive"
                          className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                          onClick={() => setUploadedImages(prev => prev.filter((_, i) => i !== index))}
                        >
                          ×
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
                
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setShowCreatePost(false);
                      setUploadedImages([]);
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleCreatePost}
                    disabled={!postContent.trim() || isUploading}
                    className="flex-1"
                  >
                    {isUploading ? 'Posting...' : 'Post'}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading posts...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <Card key={post.id} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="p-4 flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={post.author?.profile_image_url || ''} />
                    <AvatarFallback>{post.author?.full_name?.charAt(0) || 'U'}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm">{post.author?.full_name || 'Anonymous'}</p>
                      <span className={`px-2 py-1 text-xs rounded-full ${getAccountTypeBadge(post.author?.account_type || null)}`}>
                        {post.author?.account_type === 'breeder' ? 'Breeder' : 
                         post.author?.account_type === 'bidder' ? 'Bidder' : 'User'}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{getTimeAgo(post.created_at)}</p>
                  </div>
                </div>

                <div className="px-4 pb-3">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{post.content}</p>
                </div>

                {post.images && post.images.length > 0 && (
                  <div className="px-4 pb-3">
                    <div className={`grid gap-2 ${post.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                      {post.images.map((image, index) => (
                        <img 
                          key={index}
                          src={image} 
                          alt={`Post content ${index + 1}`}
                          className="w-full rounded-lg object-cover max-h-80"
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div className="px-4 py-3 border-t bg-muted/20">
                  <div className="flex items-center justify-between">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className={`flex items-center gap-2 ${likedPosts.has(post.id) ? 'text-red-500' : 'text-muted-foreground'}`}
                      onClick={() => handleLikePost(post.id)}
                    >
                      <Heart className={`h-4 w-4 ${likedPosts.has(post.id) ? 'fill-current' : ''}`} />
                      <span className="text-xs">{post.likes_count || 0}</span>
                    </Button>
                    <Button variant="ghost" size="sm" className="flex items-center gap-2 text-muted-foreground">
                      <MessageCircle className="h-4 w-4" />
                      <span className="text-xs">{post.comments_count || 0}</span>
                    </Button>
                    <Button variant="ghost" size="sm" className="flex items-center gap-2 text-muted-foreground">
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <Users className="h-5 w-5" />
            <h3 className="font-semibold">Community Stats</h3>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold">{posts.length}</p>
              <p className="text-xs opacity-90">Total Posts</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{posts.reduce((sum, post) => sum + (post.likes_count || 0), 0)}</p>
              <p className="text-xs opacity-90">Total Likes</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{posts.reduce((sum, post) => sum + (post.comments_count || 0), 0)}</p>
              <p className="text-xs opacity-90">Total Comments</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EnhancedCommunityFeed;
