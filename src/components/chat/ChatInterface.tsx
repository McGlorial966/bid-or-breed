
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MessageCircle, Users, Search } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import ChatList from './ChatList';
import ChatRoom from './ChatRoom';
import UserDirectory from './UserDirectory';

const ChatInterface = () => {
  const { user } = useAuth();
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('conversations');

  // Check if user has access to chat (breeders and bidders only)
  const hasMessageAccess = () => {
    // This would normally check user's account type from the database
    // For now, we'll assume all authenticated users have access
    // In a real implementation, you'd check the user's profile/account_type
    return user !== null;
  };

  if (!hasMessageAccess()) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Messages Not Available</h3>
          <p className="text-gray-500">
            Private messaging is only available for breeder and bidder accounts.
            Please upgrade your account to access this feature.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (selectedRoomId) {
    return (
      <ChatRoom
        roomId={selectedRoomId}
        onBack={() => setSelectedRoomId(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
          <TabsTrigger value="conversations" className="flex items-center gap-2">
            <MessageCircle className="w-4 h-4" />
            Conversations
          </TabsTrigger>
          <TabsTrigger value="find-users" className="flex items-center gap-2">
            <Search className="w-4 h-4" />
            Find Users
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="conversations" className="mt-6">
          <ChatList onSelectRoom={setSelectedRoomId} />
        </TabsContent>
        
        <TabsContent value="find-users" className="mt-6">
          <UserDirectory onStartChat={setSelectedRoomId} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ChatInterface;
