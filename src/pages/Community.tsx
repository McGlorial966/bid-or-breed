
import React, { useState } from 'react';
import ResponsiveLayout from '../components/ResponsiveLayout';
import GlassNavbar from '../components/GlassNavbar';
import CreatePostModal from '../components/CreatePostModal';
import PostCard from '../components/PostCard';
import ChatInterface from '../components/chat/ChatInterface';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageCircle, Users, PlusCircle, Search, TrendingUp, Filter } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Mock data - In real app, this would come from Supabase
const initialPosts = [
  {
    id: '1',
    title: 'Training Tips for Golden Retriever Puppies',
    content: 'Just got my new Golden Retriever puppy and looking for some training advice! What are the best methods for house training? Any tips would be appreciated! 🐕',
    author: 'Sarah Johnson',
    author_avatar: '/placeholder.svg',
    created_at: '2025-01-07T10:30:00Z',
    likes: 24,
    comments: 8,
    shares: 3,
    tags: ['dogs', 'training', 'puppies'],
    location: 'Austin, TX'
  },
  {
    id: '2',
    content: 'My Persian cat Luna just won first place at the local cat show! So proud of my little princess. Hard work and proper grooming really pays off! 🏆',
    author: 'Mike Chen',
    author_avatar: '/placeholder.svg',
    created_at: '2025-01-07T08:15:00Z',
    likes: 45,
    comments: 12,
    shares: 7,
    tags: ['cats', 'show', 'persian'],
    location: 'Dallas, TX'
  }
];

const Community = () => {
  const [activeTab, setActiveTab] = useState('feed');
  const [posts, setPosts] = useState(initialPosts);
  const [likedPosts, setLikedPosts] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [filterTag, setFilterTag] = useState('all');
  const { toast } = useToast();

  const handleSearch = (query: string) => {
    setSearchTerm(query);
  };

  const handleCreatePost = (newPost: any) => {
    setPosts([newPost, ...posts]);
  };

  const handleLike = (postId: string) => {
    setLikedPosts(prev => 
      prev.includes(postId) 
        ? prev.filter(id => id !== postId)
        : [...prev, postId]
    );
    
    setPosts(prev => 
      prev.map(post => 
        post.id === postId 
          ? { ...post, likes: likedPosts.includes(postId) ? post.likes - 1 : post.likes + 1 }
          : post
      )
    );
  };

  const handleComment = (postId: string, comment: string) => {
    setPosts(prev => 
      prev.map(post => 
        post.id === postId 
          ? { ...post, comments: post.comments + 1 }
          : post
      )
    );
    
    toast({
      title: "Comment Added",
      description: "Your comment has been posted!"
    });
  };

  const handleShare = (postId: string) => {
    setPosts(prev => 
      prev.map(post => 
        post.id === postId 
          ? { ...post, shares: post.shares + 1 }
          : post
      )
    );
    
    toast({
      title: "Post Shared",
      description: "Post has been shared to your timeline!"
    });
  };

  const filteredPosts = posts.filter(post => {
    const matchesSearch = searchTerm === '' || 
      post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (post.title && post.title.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesTag = filterTag === 'all' || 
      (post.tags && post.tags.includes(filterTag));
    
    return matchesSearch && matchesTag;
  });

  const sortedPosts = [...filteredPosts].sort((a, b) => {
    switch (sortBy) {
      case 'popular':
        return (b.likes + b.comments) - (a.likes + a.comments);
      case 'recent':
      default:
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
  });

  return (
    <ResponsiveLayout>
      <div className="hidden md:block mb-6">
        <GlassNavbar onSearch={handleSearch} />
      </div>
      
      <div className="px-4 py-6 space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Community</h1>
          <p className="text-gray-600">Connect with fellow pet lovers</p>
        </div>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
            <TabsTrigger value="feed" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Feed
            </TabsTrigger>
            <TabsTrigger value="chat" className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              Messages
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="feed" className="mt-6 space-y-6">
            {/* Create Post Section */}
            <div className="flex justify-center">
              <CreatePostModal onCreatePost={handleCreatePost}>
                <Button className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple flex items-center gap-2">
                  <PlusCircle className="h-4 w-4" />
                  Create Post
                </Button>
              </CreatePostModal>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search posts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Sort */}
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">
                    <div className="flex items-center gap-2">
                      <span>Recent</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="popular">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      <span>Popular</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>

              {/* Tag Filter */}
              <Select value={filterTag} onValueChange={setFilterTag}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Filter by tag" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tags</SelectItem>
                  <SelectItem value="dogs">Dogs</SelectItem>
                  <SelectItem value="cats">Cats</SelectItem>
                  <SelectItem value="training">Training</SelectItem>
                  <SelectItem value="health">Health</SelectItem>
                  <SelectItem value="breeding">Breeding</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Posts Feed */}
            <div className="space-y-6">
              {sortedPosts.length > 0 ? (
                sortedPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onLike={handleLike}
                    onComment={handleComment}
                    onShare={handleShare}
                    isLiked={likedPosts.includes(post.id)}
                  />
                ))
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500 mb-4">No posts found</p>
                  <CreatePostModal onCreatePost={handleCreatePost}>
                    <Button variant="outline">
                      Create the first post
                    </Button>
                  </CreatePostModal>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="chat" className="mt-6">
            <ChatInterface />
          </TabsContent>
        </Tabs>
      </div>
    </ResponsiveLayout>
  );
};

export default Community;
