
import React, { useState } from 'react';
import { Plus, Image, Camera, Users, Heart, MessageCircle, Share2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/context/AuthContext';

interface Post {
  id: string;
  author: {
    name: string;
    avatar: string;
    account_type: string;
  };
  content: string;
  image?: string;
  timestamp: string;
  likes: number;
  comments: number;
  shares: number;
}

const EnhancedCommunityFeed = () => {
  const { user, profile, isAuthenticated } = useAuth();
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [postContent, setPostContent] = useState('');

  // Mock posts data with state management
  const [posts, setPosts] = useState<Post[]>([
    {
      id: '1',
      author: {
        name: 'Sarah Johnson',
        avatar: '',
        account_type: 'breeder'
      },
      content: 'Just welcomed these beautiful Golden Retriever puppies! They will be ready for their forever homes in 8 weeks. All health checked and vaccinated. 🐕💕',
      image: '/placeholder.svg?height=300&width=400',
      timestamp: '2 hours ago',
      likes: 24,
      comments: 8,
      shares: 3
    },
    {
      id: '2',
      author: {
        name: 'Mike Chen',
        avatar: '',
        account_type: 'bidder'
      },
      content: 'Looking for recommendations for the best dog training classes in NYC. My new rescue pup needs some basic obedience training. Any suggestions?',
      timestamp: '5 hours ago',
      likes: 12,
      comments: 15,
      shares: 2
    }
  ]);

  const handleCreatePost = () => {
    if (!postContent.trim() || !user || !profile) return;
    
    const newPost: Post = {
      id: Date.now().toString(),
      author: {
        name: profile.full_name || user.email || 'Anonymous',
        avatar: profile.profile_image_url || '',
        account_type: profile.account_type || 'general_user'
      },
      content: postContent,
      timestamp: 'Just now',
      likes: 0,
      comments: 0,
      shares: 0
    };

    setPosts(prevPosts => [newPost, ...prevPosts]);
    setPostContent('');
    setShowCreatePost(false);
  };

  const getAccountTypeBadge = (accountType: string) => {
    const colors = {
      'general_user': 'bg-gray-100 text-gray-700',
      'bidder': 'bg-blue-100 text-blue-700',
      'breeder': 'bg-green-100 text-green-700'
    };
    return colors[accountType as keyof typeof colors] || colors.general_user;
  };

  return (
    <div className="space-y-4">
      {/* Create Post Card - Enhanced UI */}
      {isAuthenticated && (
        <Card className="border-2 border-dashed border-gray-200 hover:border-bidbreed-purple transition-colors create-post-card">
          <CardContent className="p-4">
            {!showCreatePost ? (
              <button
                onClick={() => setShowCreatePost(true)}
                className="w-full flex items-center gap-3 text-left text-gray-600 hover:text-bidbreed-purple transition-colors"
              >
                <Avatar className="w-10 h-10">
                  <AvatarImage src={profile?.profile_image_url || ''} />
                  <AvatarFallback className="bg-bidbreed-purple text-white">
                    {profile?.full_name?.charAt(0) || user?.email?.charAt(0)?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium">What's on your mind?</p>
                  <p className="text-sm text-gray-500">Share something with the community...</p>
                </div>
                <Plus className="h-5 w-5 text-bidbreed-purple" />
              </button>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={profile?.profile_image_url || ''} />
                    <AvatarFallback className="bg-bidbreed-purple text-white">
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
                
                {/* Action Buttons */}
                <div className="flex flex-col gap-3 pt-3 border-t">
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1 justify-center gap-2">
                      <Image className="h-4 w-4" />
                      Photo
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1 justify-center gap-2">
                      <Camera className="h-4 w-4" />
                      Camera
                    </Button>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => setShowCreatePost(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleCreatePost}
                      disabled={!postContent.trim()}
                      className="flex-1 bg-bidbreed-purple hover:bg-bidbreed-purple/90"
                    >
                      Post
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Posts Feed */}
      <div className="space-y-4">
        {posts.map((post) => (
          <Card key={post.id} className="overflow-hidden">
            <CardContent className="p-0">
              {/* Post Header */}
              <div className="p-4 flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={post.author.avatar} />
                  <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm">{post.author.name}</p>
                    <span className={`px-2 py-1 text-xs rounded-full ${getAccountTypeBadge(post.author.account_type)}`}>
                      {post.author.account_type === 'general_user' ? 'User' : 
                       post.author.account_type === 'bidder' ? 'Bidder' : 'Breeder'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">{post.timestamp}</p>
                </div>
              </div>

              {/* Post Content */}
              <div className="px-4 pb-3">
                <p className="text-sm leading-relaxed">{post.content}</p>
              </div>

              {/* Post Image */}
              {post.image && (
                <div className="px-4 pb-3">
                  <img 
                    src={post.image} 
                    alt="Post content" 
                    className="w-full rounded-lg object-cover max-h-80"
                  />
                </div>
              )}

              {/* Post Actions */}
              <div className="px-4 py-3 border-t bg-gray-50">
                <div className="flex items-center justify-between">
                  <Button variant="ghost" size="sm" className="flex items-center gap-2 text-gray-600 hover:text-red-500">
                    <Heart className="h-4 w-4" />
                    <span className="text-xs">{post.likes}</span>
                  </Button>
                  <Button variant="ghost" size="sm" className="flex items-center gap-2 text-gray-600 hover:text-blue-500">
                    <MessageCircle className="h-4 w-4" />
                    <span className="text-xs">{post.comments}</span>
                  </Button>
                  <Button variant="ghost" size="sm" className="flex items-center gap-2 text-gray-600 hover:text-green-500">
                    <Share2 className="h-4 w-4" />
                    <span className="text-xs">{post.shares}</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Community Stats */}
      <Card className="bg-gradient-to-r from-bidbreed-purple to-purple-600 text-white">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <Users className="h-5 w-5" />
            <h3 className="font-semibold">Community Stats</h3>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold">1,247</p>
              <p className="text-xs text-purple-100">Active Members</p>
            </div>
            <div>
              <p className="text-2xl font-bold">89</p>
              <p className="text-xs text-purple-100">Posts Today</p>
            </div>
            <div>
              <p className="text-2xl font-bold">456</p>
              <p className="text-xs text-purple-100">Total Interactions</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EnhancedCommunityFeed;
