
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Search, Bell, User, LogOut, Crown, Briefcase, Settings, Shield, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';
import TutorialTrigger from './TutorialTrigger';
import MessageBadge from './MessageBadge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const { user, profile, isAuthenticated, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleSignIn = () => {
    navigate('/login');
  };

  const getAccountTypeDisplay = () => {
    if (!profile?.account_type) return null;
    
    switch (profile.account_type) {
      case 'bidder':
        return (
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            <Briefcase className="w-3 h-3 mr-1" />
            Bidder
          </Badge>
        );
      case 'breeder':
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            <Crown className="w-3 h-3 mr-1" />
            Breeder
          </Badge>
        );
      case 'admin':
        return (
          <Badge variant="secondary" className="bg-red-100 text-red-800">
            <Shield className="w-3 h-3 mr-1" />
            Admin
          </Badge>
        );
      default:
        return null;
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

  const getProfileIcon = () => {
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

  return (
    <nav className="bg-white shadow-sm py-4">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-full bg-bidbreed-purple flex items-center justify-center">
              <span className="text-white font-bold text-lg">B&B</span>
            </div>
            <span className="text-2xl font-bold text-bidbreed-dark-text hidden sm:inline-block">Bid & Breed</span>
          </Link>
          
          {/* User Actions */}
          <div className="flex items-center space-x-6">
            <button className="text-bidbreed-dark-text hover:text-bidbreed-purple">
              <Search size={20} />
            </button>
            <Link 
              to="/messages" 
              className="text-bidbreed-dark-text hover:text-bidbreed-purple relative"
            >
              <MessageBadge iconClassName="text-bidbreed-dark-text hover:text-bidbreed-purple" />
            </Link>
            <button className="text-bidbreed-dark-text hover:text-bidbreed-purple">
              <Bell size={20} />
            </button>
            {isAuthenticated && <TutorialTrigger />}
            
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <div className="h-10 w-10 rounded-full bg-bidbreed-purple/10 flex items-center justify-center text-bidbreed-purple font-semibold transition-all duration-200 hover:scale-105">
                      {profile?.full_name ? profile.full_name.charAt(0) : user?.email?.charAt(0)?.toUpperCase()}
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 bg-white border shadow-lg z-50 animate-fade-in">
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      {profile?.full_name && <p className="font-medium">{profile.full_name}</p>}
                      {user?.email && (
                        <p className="w-[200px] truncate text-sm text-muted-foreground">
                          {user.email}
                        </p>
                      )}
                      <div className="mt-1">
                        {getAccountTypeDisplay()}
                      </div>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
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
              <Button 
                className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple text-white"
                onClick={handleSignIn}
              >
                Sign In
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
