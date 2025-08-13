import React from 'react';
import { useParams } from 'react-router-dom';
import ResponsiveLayout from '@/components/ResponsiveLayout';
import ChatInterface from '@/components/chat/ChatInterface';
import ChatRoom from '@/components/chat/ChatRoom';

const Messages = () => {
  const { roomId } = useParams();

  return (
    <ResponsiveLayout showFooter={false}>
      <div className="container mx-auto px-4 py-6">
        {roomId ? (
          <ChatRoom
            roomId={roomId}
            onBack={() => window.history.back()}
          />
        ) : (
          <div>
            <h1 className="text-2xl font-bold mb-6">Messages</h1>
            <ChatInterface />
          </div>
        )}
      </div>
    </ResponsiveLayout>
  );
};

export default Messages;