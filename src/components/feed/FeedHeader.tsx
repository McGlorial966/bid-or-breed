import React from 'react';
import { Search, Bell } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import MessageBadge from '@/components/MessageBadge';

interface FeedHeaderProps {
  activeTab: 'foryou' | 'following' | 'trending';
  onTabChange: (tab: 'foryou' | 'following' | 'trending') => void;
}

const FeedHeader: React.FC<FeedHeaderProps> = ({ activeTab, onTabChange }) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <header className="absolute top-0 left-0 right-0 z-20 safe-area-top">
      <div className="flex items-center justify-between px-4 py-3">
        {/* Search */}
        <button 
          onClick={() => navigate('/animals')}
          className="w-10 h-10 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center"
        >
          <Search className="w-5 h-5 text-white" />
        </button>

        {/* Tab switcher */}
        <div className="flex items-center gap-1 bg-black/20 backdrop-blur-sm rounded-full p-1">
          <button
            onClick={() => onTabChange('following')}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium transition-all",
              activeTab === 'following' 
                ? "bg-white text-black" 
                : "text-white/80 hover:text-white"
            )}
          >
            Following
          </button>
          <button
            onClick={() => onTabChange('foryou')}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium transition-all",
              activeTab === 'foryou' 
                ? "bg-white text-black" 
                : "text-white/80 hover:text-white"
            )}
          >
            Discover
          </button>
          <button
            onClick={() => onTabChange('trending')}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium transition-all",
              activeTab === 'trending' 
                ? "bg-white text-black" 
                : "text-white/80 hover:text-white"
            )}
          >
            Trending
          </button>
        </div>

        {/* Messages & Notifications */}
        <div className="flex items-center gap-2">
          {/* Messages */}
          <button 
            onClick={() => navigate('/messages')}
            className="w-10 h-10 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center"
          >
            <MessageBadge variant="header" />
          </button>
          
          {/* Notifications */}
          <button 
            onClick={() => navigate('/notifications')}
            className="w-10 h-10 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center relative"
          >
            <Bell className="w-5 h-5 text-white" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center">
              3
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default FeedHeader;
