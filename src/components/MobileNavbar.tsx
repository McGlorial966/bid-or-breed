
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Gavel, Heart, Users, User, Crown, Briefcase, LogOut, Settings, Shield, MessageCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import MessageBadge from './MessageBadge';

const MobileNavbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, profile, signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const getProfileIcon = () => {
    if (!isAuthenticated) return User;
    
    switch (profile?.account_type) {
      case 'bidder':
        return Briefcase;
      case 'breeder':
        return Crown;
      case 'admin':
        return Shield;
      default:
        return User;
    }
  };

  const getProfileLabel = () => {
    if (!isAuthenticated) return 'Login';
    
    switch (profile?.account_type) {
      case 'bidder':
        return 'Bidder';
      case 'breeder':
        return 'Breeder';
      case 'admin':
        return 'Admin';
      default:
        return 'Profile';
    }
  };

  const getDashboardPath = () => {
    if (!profile?.account_type) return '/profile';
    
    switch (profile.account_type) {
      case 'bidder':
        return '/dashboard/bidder';
      case 'breeder':
        return '/dashboard/breeder';
      case 'admin':
        return '/dashboard/admin';
      default:
        return '/profile';
    }
  };

  // Main navigation items (without dashboard)
  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/auctions', icon: Gavel, label: 'Auctions' },
    { path: '/animals', icon: Heart, label: 'Animals' },
    { path: '/community', icon: Users, label: 'Community' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/85 backdrop-blur-xl border-t border-white/30 shadow-2xl">
      <div className="flex justify-around items-center py-3 px-2 max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center py-2 px-2 rounded-xl transition-all duration-300 transform text-xs ${
                isActive 
                  ? 'text-bidbreed-purple bg-bidbreed-purple/15 scale-105 shadow-lg' 
                  : 'text-gray-600 hover:text-bidbreed-purple hover:bg-bidbreed-purple/8 hover:scale-105'
              }`}
            >
              <Icon size={20} className="mb-1" />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}

        {/* Messages with Badge */}
        <Link
          to="/messages"
          className={`flex flex-col items-center justify-center py-2 px-2 rounded-xl transition-all duration-300 transform text-xs ${
            location.pathname.startsWith('/messages')
              ? 'text-bidbreed-purple bg-bidbreed-purple/15 scale-105 shadow-lg' 
              : 'text-gray-600 hover:text-bidbreed-purple hover:bg-bidbreed-purple/8 hover:scale-105'
          }`}
        >
          <MessageBadge showLabel label="Messages" />
        </Link>
        
        {/* Profile/Login with Dropdown for authenticated users */}
        {isAuthenticated ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className={`flex flex-col items-center justify-center py-2 px-2 rounded-xl transition-all duration-300 transform text-xs ${
                  location.pathname === '/profile' || location.pathname.includes('/dashboard')
                    ? 'text-bidbreed-purple bg-bidbreed-purple/15 scale-105 shadow-lg' 
                    : 'text-gray-600 hover:text-bidbreed-purple hover:bg-bidbreed-purple/8 hover:scale-105'
                }`}
              >
                {React.createElement(getProfileIcon(), { size: 20, className: "mb-1 transition-all duration-200" })}
                <span className="text-xs font-medium">{getProfileLabel()}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-white border shadow-lg z-50 mb-2 animate-fade-in">
              <DropdownMenuItem asChild>
                <Link to="/profile" className="flex items-center">
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to={getDashboardPath()} className="flex items-center">
                  {React.createElement(getProfileIcon(), { className: "mr-2 h-4 w-4" })}
                  Dashboard
                </Link>
              </DropdownMenuItem>
              {profile?.account_type === 'admin' && (
                <DropdownMenuItem asChild>
                  <Link to="/become-admin" className="flex items-center">
                    <Shield className="mr-2 h-4 w-4" />
                    User Management
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuItem asChild>
                <Link to="/messages" className="flex items-center">
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Messages
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/settings" className="flex items-center">
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="cursor-pointer text-red-600 focus:text-red-600" 
                onClick={handleLogout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Link
            to="/login"
            className={`flex flex-col items-center justify-center py-2 px-2 rounded-xl transition-all duration-300 transform text-xs ${
              location.pathname === '/login'
                ? 'text-bidbreed-purple bg-bidbreed-purple/15 scale-105 shadow-lg' 
                : 'text-gray-600 hover:text-bidbreed-purple hover:bg-bidbreed-purple/8 hover:scale-105'
            }`}
          >
            <User size={20} className="mb-1" />
            <span className="text-xs font-medium">{getProfileLabel()}</span>
          </Link>
        )}
      </div>
    </nav>
  );
};

export default MobileNavbar;
