import React from 'react';
import { Home, Compass, PlusSquare, MessageCircle, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

interface FeedNavigationProps {
  onCreateClick: () => void;
}

const FeedNavigation: React.FC<FeedNavigationProps> = ({ onCreateClick }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: Compass, label: 'Discover', path: '/auctions' },
    { icon: PlusSquare, label: 'Create', path: null, action: onCreateClick },
    { icon: MessageCircle, label: 'Messages', path: '/messages' },
    { icon: User, label: 'Profile', path: '/profile' },
  ];

  return (
    <nav className="absolute bottom-0 left-0 right-0 z-20 safe-area-bottom">
      <div className="bg-black/80 backdrop-blur-lg border-t border-white/10">
        <div className="flex items-center justify-around py-2 px-4">
          {navItems.map((item, index) => {
            const isActive = item.path === location.pathname;
            const Icon = item.icon;

            if (item.action) {
              return (
                <button
                  key={index}
                  onClick={item.action}
                  className="flex flex-col items-center gap-1 py-1 px-3"
                >
                  <div className="w-12 h-8 bg-gradient-to-r from-primary to-primary/80 rounded-lg flex items-center justify-center">
                    <Icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                </button>
              );
            }

            return (
              <button
                key={index}
                onClick={() => item.path && navigate(item.path)}
                className="flex flex-col items-center gap-1 py-1 px-3"
              >
                <Icon 
                  className={cn(
                    "w-6 h-6 transition-colors",
                    isActive ? "text-white" : "text-white/60"
                  )} 
                />
                <span 
                  className={cn(
                    "text-[10px] transition-colors",
                    isActive ? "text-white" : "text-white/60"
                  )}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default FeedNavigation;
