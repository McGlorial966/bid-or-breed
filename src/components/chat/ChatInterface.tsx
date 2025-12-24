import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MessageCircle, Users, Search, Plus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import ChatList from './ChatList';
import ChatRoom from './ChatRoom';
import UserDirectory from './UserDirectory';
import CreateGroupModal from './CreateGroupModal';

const ChatInterface = () => {
  const { user } = useAuth();
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('conversations');
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  const hasMessageAccess = () => {
    return user !== null;
  };

  if (!hasMessageAccess()) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <MessageCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">Messages Not Available</h3>
          <p className="text-muted-foreground">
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
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">Messages</h2>
        <Button onClick={() => setShowCreateGroup(true)} variant="outline" size="sm">
          <Plus className="w-4 h-4 mr-2" />
          New Group
        </Button>
      </div>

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

      <CreateGroupModal
        open={showCreateGroup}
        onClose={() => setShowCreateGroup(false)}
        onGroupCreated={(roomId) => {
          setSelectedRoomId(roomId);
          setShowCreateGroup(false);
        }}
      />
    </div>
  );
};

export default ChatInterface;
