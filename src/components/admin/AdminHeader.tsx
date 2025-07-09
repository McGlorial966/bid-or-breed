
import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import {
  Bell,
  Settings,
  User,
  LogOut,
  Shield,
  ChevronDown,
  Menu,
  Search,
  UserPlus,
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import AddAdminModal from './AddAdminModal';

interface AdminHeaderProps {
  onMobileMenuToggle?: () => void;
  showMobileMenuButton?: boolean;
}

const AdminHeader = ({ onMobileMenuToggle, showMobileMenuButton = false }: AdminHeaderProps) => {
  const { profile, signOut } = useAuth();
  const [notificationCount] = useState(3); // Mock notification count

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="flex h-16 items-center justify-between px-4 lg:px-6">
        {/* Left side - Logo and Mobile Menu */}
        <div className="flex items-center space-x-4">
          {showMobileMenuButton && (
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={onMobileMenuToggle}
            >
              <Menu className="h-5 w-5" />
            </Button>
          )}
          
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-slate-800">Admin Portal</h1>
              <p className="text-xs text-slate-600">Bid & Breed Platform</p>
            </div>
          </div>
        </div>

        {/* Center - Search (Desktop only) */}
        <div className="hidden lg:flex flex-1 max-w-lg mx-8">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search users, reports, analytics..."
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Right side - Add Admin, Notifications and Profile */}
        <div className="flex items-center space-x-3">
          {/* Add Admin Button */}
          <AddAdminModal>
            <Button 
              size="sm" 
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-sm hover:shadow-md transition-all duration-200 animate-fade-in"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Add Admin</span>
              <span className="sm:hidden">Add</span>
              <Sparkles className="h-3 w-3 ml-1 opacity-80" />
            </Button>
          </AddAdminModal>

          {/* Notifications */}
          <Button variant="ghost" size="sm" className="relative">
            <Bell className="h-5 w-5" />
            {notificationCount > 0 && (
              <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center p-0">
                {notificationCount}
              </Badge>
            )}
          </Button>

          {/* Admin Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center space-x-2 hover:bg-slate-100">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={profile?.profile_image_url || ''} />
                  <AvatarFallback className="bg-blue-100 text-blue-800 font-semibold text-sm">
                    {profile?.full_name?.charAt(0) || profile?.email?.charAt(0) || 'A'}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-slate-800">
                    {profile?.full_name || 'Admin User'}
                  </p>
                  <div className="flex items-center">
                    <Shield className="h-3 w-3 text-blue-600 mr-1" />
                    <span className="text-xs text-blue-600">Administrator</span>
                  </div>
                </div>
                <ChevronDown className="h-4 w-4 text-slate-600" />
              </Button>
            </DropdownMenuTrigger>
            
            <DropdownMenuContent className="w-64 bg-white border border-slate-200 shadow-lg" align="end">
              <DropdownMenuLabel className="pb-2">
                <div className="flex items-center space-x-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={profile?.profile_image_url || ''} />
                    <AvatarFallback className="bg-blue-100 text-blue-800 font-semibold">
                      {profile?.full_name?.charAt(0) || profile?.email?.charAt(0) || 'A'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-slate-800">
                      {profile?.full_name || 'Admin User'}
                    </p>
                    <p className="text-sm text-slate-600">{profile?.email}</p>
                    <Badge className="bg-blue-100 text-blue-800 text-xs mt-1">
                      <Shield className="h-3 w-3 mr-1" />
                      Administrator
                    </Badge>
                  </div>
                </div>
              </DropdownMenuLabel>
              
              <DropdownMenuSeparator />
              
              <DropdownMenuGroup>
                <DropdownMenuLabel className="text-xs text-slate-500 uppercase tracking-wide">
                  Account
                </DropdownMenuLabel>
                <DropdownMenuItem asChild>
                  <Link to="/admin/profile" className="flex items-center cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    <span>My Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/admin/settings" className="flex items-center cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem
                onClick={signOut}
                className="text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer"
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sign Out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
