
import React, { useState } from 'react';
import ResponsiveLayout from '@/components/ResponsiveLayout';
import EnhancedCommunityFeed from '@/components/EnhancedCommunityFeed';
import FindBreedersPage from '@/components/FindBreedersPage';
import UserDirectory from '@/components/chat/UserDirectory';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MessageCircle, Users, Search } from 'lucide-react';

const Community = () => {
  return (
    <ResponsiveLayout showFooter={false}>
      <div className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-bidbreed-dark-text mb-2">
            Community
          </h1>
          <p className="text-gray-600">
            Connect with fellow pet enthusiasts and find trusted breeders
          </p>
        </div>

        <Tabs defaultValue="feed" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="feed" className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4" />
              Community Feed
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Find Users
            </TabsTrigger>
            <TabsTrigger value="breeders" className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              Find Breeders
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="feed" className="mt-6">
            <EnhancedCommunityFeed />
          </TabsContent>
          
          <TabsContent value="users" className="mt-6">
            <UserDirectory onStartChat={(roomId) => {
              // Handle chat room navigation
              console.log('Starting chat with room:', roomId);
            }} />
          </TabsContent>
          
          <TabsContent value="breeders" className="mt-6">
            <FindBreedersPage />
          </TabsContent>
        </Tabs>
      </div>
    </ResponsiveLayout>
  );
};

export default Community;
