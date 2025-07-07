
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { BookOpen, Video, Calendar, Users, Search, Trophy, Clock, Star } from 'lucide-react';

const EducationalCenter = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const articles = [
    {
      id: 1,
      title: "First-Time Pet Owner's Complete Guide",
      category: "Basics",
      readTime: "15 min",
      difficulty: "Beginner",
      rating: 4.8,
      description: "Everything you need to know before bringing your new pet home"
    },
    {
      id: 2,
      title: "Understanding Dog Breed Characteristics",
      category: "Breeds",
      readTime: "12 min",
      difficulty: "Intermediate",
      rating: 4.9,
      description: "Learn about different breed traits, temperaments, and care needs"
    },
    {
      id: 3,
      title: "Pet Nutrition and Feeding Guidelines",
      category: "Health",
      readTime: "10 min",
      difficulty: "Beginner",
      rating: 4.7,
      description: "Proper nutrition for optimal health and development"
    }
  ];

  const videos = [
    {
      id: 1,
      title: "Puppy Training Basics",
      duration: "25:30",
      instructor: "Dr. Sarah Wilson",
      views: "125K",
      rating: 4.9
    },
    {
      id: 2,
      title: "Recognizing Signs of Illness in Pets",
      duration: "18:45",
      instructor: "Dr. Michael Chen",
      views: "89K",
      rating: 4.8
    },
    {
      id: 3,
      title: "Creating a Pet-Friendly Home",
      duration: "20:15",
      instructor: "Lisa Martinez",
      views: "67K",
      rating: 4.6
    }
  ];

  const upcomingWebinars = [
    {
      id: 1,
      title: "Ask the Vet: Common Health Concerns",
      date: "2024-07-20",
      time: "7:00 PM EST",
      instructor: "Dr. Jennifer Adams",
      attendees: 234,
      isLive: false
    },
    {
      id: 2,
      title: "Positive Reinforcement Training Methods",
      date: "2024-07-25",
      time: "6:00 PM EST",
      instructor: "Mark Thompson",
      attendees: 189,
      isLive: false
    }
  ];

  const quizzes = [
    {
      id: 1,
      title: "Breed Compatibility Quiz",
      questions: 15,
      duration: "10 min",
      description: "Find the perfect breed for your lifestyle",
      completions: "25K+"
    },
    {
      id: 2,
      title: "Pet Care Knowledge Test",
      questions: 20,
      duration: "15 min",
      description: "Test your pet care knowledge",
      completions: "18K+"
    },
    {
      id: 3,
      title: "Emergency Care Assessment",
      questions: 12,
      duration: "8 min",
      description: "Learn to recognize pet emergencies",
      completions: "12K+"
    }
  ];

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-bidbreed-dark-text mb-2">Learning Center</h1>
        <p className="text-gray-600">Comprehensive resources for pet owners and enthusiasts</p>
      </div>

      {/* Search and Filter */}
      <div className="mb-8 flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search articles, videos, and resources..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline">
          <Trophy className="h-4 w-4 mr-2" />
          My Progress
        </Button>
      </div>

      <Tabs defaultValue="articles" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="articles">Articles</TabsTrigger>
          <TabsTrigger value="videos">Videos</TabsTrigger>
          <TabsTrigger value="webinars">Webinars</TabsTrigger>
          <TabsTrigger value="quizzes">Quizzes</TabsTrigger>
        </TabsList>

        <TabsContent value="articles" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <Card key={article.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="outline">{article.category}</Badge>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="text-sm">{article.rating}</span>
                    </div>
                  </div>
                  <CardTitle className="text-lg">{article.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-sm mb-4">{article.description}</p>
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="h-4 w-4" />
                      {article.readTime}
                    </div>
                    <Badge variant="secondary">{article.difficulty}</Badge>
                  </div>
                  <Button className="w-full">Read Article</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="videos" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((video) => (
              <Card key={video.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="relative">
                    <div className="bg-gray-200 h-40 rounded-lg flex items-center justify-center">
                      <Video className="h-12 w-12 text-gray-400" />
                    </div>
                    <Badge className="absolute bottom-2 right-2 bg-black/70 text-white">
                      {video.duration}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <h3 className="font-semibold mb-2">{video.title}</h3>
                  <div className="text-sm text-gray-600 mb-2">
                    by {video.instructor}
                  </div>
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="text-sm">{video.rating}</span>
                    </div>
                    <span className="text-sm text-gray-600">{video.views} views</span>
                  </div>
                  <Button className="w-full">Watch Video</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="webinars" className="space-y-6">
          <div className="space-y-4">
            {upcomingWebinars.map((webinar) => (
              <Card key={webinar.id}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-2">{webinar.title}</h3>
                      <div className="flex items-center gap-4 text-gray-600 mb-2">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {webinar.date}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {webinar.time}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mb-4">
                        <span className="text-sm text-gray-600">by {webinar.instructor}</span>
                        <span className="text-sm text-gray-600">•</span>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          <span className="text-sm text-gray-600">{webinar.attendees} registered</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline">Set Reminder</Button>
                      <Button className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple">
                        Register
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="quizzes" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.map((quiz) => (
              <Card key={quiz.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">{quiz.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-sm mb-4">{quiz.description}</p>
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span>Questions: {quiz.questions}</span>
                      <span>Duration: {quiz.duration}</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      {quiz.completions} people completed
                    </div>
                  </div>
                  <Button className="w-full">Take Quiz</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EducationalCenter;
