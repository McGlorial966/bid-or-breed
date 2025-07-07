
import React, { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Heart, MessageCircle, Share2, Trophy, Calendar, Camera, Video, Star } from 'lucide-react';

const CommunityFeed = () => {
  const [likedPosts, setLikedPosts] = useState<number[]>([]);

  const handleLike = (postId: number) => {
    setLikedPosts(prev => 
      prev.includes(postId) 
        ? prev.filter(id => id !== postId)
        : [...prev, postId]
    );
  };

  const feedPosts = [
    {
      id: 1,
      user: {
        name: "Sarah Johnson",
        avatar: "",
        verified: true,
        role: "Golden Retriever Breeder"
      },
      content: "Meet our newest champion bloodline puppy! This little guy is already showing amazing temperament and conformation. 🏆",
      images: ["https://images.unsplash.com/photo-1552053831-71594a27632d"],
      timestamp: "2 hours ago",
      likes: 47,
      comments: 15,
      shares: 3,
      type: "showcase"
    },
    {
      id: 2,
      user: {
        name: "Mike Chen",
        avatar: "",
        verified: false,
        role: "Pet Owner"
      },
      content: "Luna just completed her first agility class! So proud of how far she's come. Any tips for the next level? #training #progress",
      images: ["https://images.unsplash.com/photo-1543163521-1bf539c55dd2"],
      timestamp: "4 hours ago",
      likes: 23,
      comments: 8,
      shares: 1,
      type: "milestone"
    },
    {
      id: 3,
      user: {
        name: "Dr. Lisa Martinez",
        avatar: "",
        verified: true,
        role: "Veterinarian"
      },
      content: "Reminder: Puppy vaccination schedules are crucial for your pet's health. Here's what you need to know about timing and importance.",
      images: [],
      timestamp: "6 hours ago",
      likes: 89,
      comments: 22,
      shares: 34,
      type: "educational"
    }
  ];

  const milestones = [
    {
      id: 1,
      petName: "Bella",
      owner: "Emma Wilson",
      milestone: "First Birthday",
      date: "2024-06-15",
      image: "https://images.unsplash.com/photo-1535268647677-300dbf3d78d1",
      description: "Our little girl is growing up so fast!"
    },
    {
      id: 2,
      petName: "Max",
      owner: "John Davis",
      milestone: "Completed Training",
      date: "2024-06-10",
      image: "https://images.unsplash.com/photo-1582562124811-c09040d0a901",
      description: "Graduated from advanced obedience class with flying colors!"
    }
  ];

  const achievements = [
    {
      id: 1,
      title: "First Time Parent",
      description: "Successfully raised your first puppy",
      icon: "🐕",
      rarity: "Common"
    },
    {
      id: 2,
      title: "Training Master",
      description: "Completed 5 training milestones",
      icon: "🏆",
      rarity: "Rare"
    },
    {
      id: 3,
      title: "Health Guardian",
      description: "Maintained perfect vaccination schedule",
      icon: "🛡️",
      rarity: "Epic"
    }
  ];

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-bidbreed-dark-text mb-2">Community Feed</h1>
        <p className="text-gray-600">Share your pet's journey and connect with other pet lovers</p>
      </div>

      <Tabs defaultValue="feed" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="feed">Feed</TabsTrigger>
          <TabsTrigger value="milestones">Milestones</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="feed" className="space-y-6">
          {/* Create Post */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-3">
                <Avatar>
                  <AvatarFallback>YU</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="bg-gray-100 rounded-lg p-3 mb-3">
                    <input 
                      type="text" 
                      placeholder="Share your pet's latest adventure..."
                      className="w-full bg-transparent outline-none"
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm">
                        <Camera className="h-4 w-4 mr-1" />
                        Photo
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Video className="h-4 w-4 mr-1" />
                        Video
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Trophy className="h-4 w-4 mr-1" />
                        Milestone
                      </Button>
                    </div>
                    <Button size="sm" className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple">
                      Share
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Feed Posts */}
          <div className="space-y-6">
            {feedPosts.map((post) => (
              <Card key={post.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>{post.user.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{post.user.name}</span>
                          {post.user.verified && (
                            <Badge className="bg-blue-100 text-blue-800 text-xs">
                              Verified
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-gray-600">{post.user.role}</div>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">{post.timestamp}</div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="mb-4">{post.content}</p>
                  
                  {post.images.length > 0 && (
                    <div className="mb-4">
                      <img 
                        src={post.images[0]} 
                        alt="Post content"
                        className="w-full h-64 object-cover rounded-lg"
                      />
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex items-center gap-6">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleLike(post.id)}
                        className={likedPosts.includes(post.id) ? "text-red-500" : ""}
                      >
                        <Heart className={`h-4 w-4 mr-1 ${likedPosts.includes(post.id) ? 'fill-current' : ''}`} />
                        {post.likes + (likedPosts.includes(post.id) ? 1 : 0)}
                      </Button>
                      <Button variant="ghost" size="sm">
                        <MessageCircle className="h-4 w-4 mr-1" />
                        {post.comments}
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Share2 className="h-4 w-4 mr-1" />
                        {post.shares}
                      </Button>
                    </div>
                    <Badge variant="outline" className="capitalize">
                      {post.type}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="milestones" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {milestones.map((milestone) => (
              <Card key={milestone.id} className="overflow-hidden">
                <div className="relative">
                  <img 
                    src={milestone.image} 
                    alt={milestone.petName}
                    className="w-full h-48 object-cover"
                  />
                  <Badge className="absolute top-4 left-4 bg-bidbreed-purple">
                    Milestone
                  </Badge>
                </div>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold">{milestone.petName}</h3>
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Calendar className="h-4 w-4" />
                      {milestone.date}
                    </div>
                  </div>
                  <div className="text-sm text-gray-600 mb-2">by {milestone.owner}</div>
                  <Badge variant="outline" className="mb-3">
                    {milestone.milestone}
                  </Badge>
                  <p className="text-gray-600">{milestone.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {achievements.map((achievement) => (
              <Card key={achievement.id} className="text-center">
                <CardContent className="p-6">
                  <div className="text-4xl mb-4">{achievement.icon}</div>
                  <h3 className="text-lg font-semibold mb-2">{achievement.title}</h3>
                  <p className="text-gray-600 text-sm mb-4">{achievement.description}</p>
                  <Badge 
                    variant="outline" 
                    className={`
                      ${achievement.rarity === 'Common' ? 'border-gray-300 text-gray-600' : ''}
                      ${achievement.rarity === 'Rare' ? 'border-blue-300 text-blue-600' : ''}
                      ${achievement.rarity === 'Epic' ? 'border-purple-300 text-purple-600' : ''}
                    `}
                  >
                    {achievement.rarity}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CommunityFeed;
