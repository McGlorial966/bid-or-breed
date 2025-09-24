import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AccountTypeSelector from './AccountTypeSelector';
import SubscriptionManager from './SubscriptionManager';
import QuickStatsCard from './QuickStatsCard';
import ActivityFeed, { sampleActivities } from './ActivityFeed';
import DigitalWallet from './DigitalWallet';
import ProfilePhotoUpload from './ProfilePhotoUpload';
import { 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  Edit, 
  Save, 
  X,
  Heart,
  Eye,
  MessageCircle,
  Gavel,
  Award,
  Camera,
  Wallet,
  Trophy,
  Settings
} from 'lucide-react';
import { useAuth, type AccountType } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const ProfilePage = () => {
  const { profile, isAuthenticated, updateAccountType, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedAccountType, setSelectedAccountType] = useState<AccountType>(
    (profile?.account_type as AccountType) || 'general_user'
  );
  const [editForm, setEditForm] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    bio: '',
    location: '',
    website: ''
  });

  const handleSaveProfile = async () => {
    if (!profile?.id) return;

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: editForm.full_name,
          phone: editForm.phone,
          bio: editForm.bio,
          address: editForm.location
        })
        .eq('id', profile.id);

      if (error) throw error;

      await refreshProfile();
      
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated."
      });
      setIsEditing(false);
    } catch (error: any) {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAccountTypeChange = async () => {
    if (selectedAccountType !== profile?.account_type) {
      const success = await updateAccountType(selectedAccountType);
      if (success) {
        toast({
          title: "Account Type Updated",
          description: `Your account has been updated to ${selectedAccountType.replace('_', ' ')}.`
        });
      }
    }
  };

  const handlePhotoUpdate = async (url: string) => {
    await refreshProfile();
  };

  const handleAccountTypeSelect = (type: AccountType) => {
    setSelectedAccountType(type);
  };

  const getAccountTypeBadge = (accountType?: string) => {
    switch (accountType) {
      case 'breeder':
        return <Badge className="bg-green-100 text-green-800">🏆 Breeder</Badge>;
      case 'bidder':
        return <Badge className="bg-blue-100 text-blue-800">💼 Professional Bidder</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">👤 General User</Badge>;
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardContent className="text-center p-6">
            <p>Please log in to view your profile.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
            <div className="relative">
              {isEditing ? (
                <ProfilePhotoUpload
                  currentPhotoUrl={profile?.profile_image_url}
                  onPhotoUpdate={handlePhotoUpdate}
                />
              ) : (
                <div className="relative">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={profile?.profile_image_url || '/placeholder.svg'} />
                    <AvatarFallback className="text-2xl">
                      {profile?.full_name?.charAt(0) || profile?.email?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                </div>
              )}
            </div>

            <div className="flex-1 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold">
                    {profile?.full_name || 'User Profile'}
                  </h1>
                  <p className="text-gray-600">{profile?.email}</p>
                </div>
                
                <div className="flex items-center space-x-2 mt-2 sm:mt-0">
                  {getAccountTypeBadge(profile?.account_type)}
                  <Button
                    onClick={() => setIsEditing(!isEditing)}
                    variant={isEditing ? "outline" : "default"}
                    size="sm"
                    className="flex items-center space-x-2"
                    disabled={isSaving}
                  >
                    {isEditing ? (
                      <>
                        <X className="h-4 w-4" />
                        <span>Cancel</span>
                      </>
                    ) : (
                      <>
                        <Edit className="h-4 w-4" />
                        <span>Edit Profile</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {isEditing ? (
                <div className="space-y-4 mt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      placeholder="Full Name"
                      value={editForm.full_name}
                      onChange={(e) => setEditForm({...editForm, full_name: e.target.value})}
                    />
                    <Input
                      placeholder="Phone Number"
                      value={editForm.phone}
                      onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                    />
                    <Input
                      placeholder="Location"
                      value={editForm.location}
                      onChange={(e) => setEditForm({...editForm, location: e.target.value})}
                    />
                    <Input
                      placeholder="Website"
                      value={editForm.website}
                      onChange={(e) => setEditForm({...editForm, website: e.target.value})}
                    />
                  </div>
                  <Textarea
                    placeholder="Bio"
                    value={editForm.bio}
                    onChange={(e) => setEditForm({...editForm, bio: e.target.value})}
                    rows={3}
                  />
                  <Button 
                    onClick={handleSaveProfile} 
                    className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple"
                    disabled={isSaving}
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center text-gray-600">
                    <Phone className="h-4 w-4 mr-2" />
                    <span>{profile?.phone || 'No phone number'}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <MapPin className="h-4 w-4 mr-2" />
                    <span>{profile?.address || 'No location set'}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="wallet" className="flex items-center gap-2">
            <Wallet className="h-4 w-4" />
            Wallet
          </TabsTrigger>
          <TabsTrigger value="rewards" className="flex items-center gap-2">
            <Trophy className="h-4 w-4" />
            Rewards
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <QuickStatsCard
                title="Profile Views"
                value="1.2K"
                change={{ value: 12, type: 'increase', period: 'last week' }}
                icon={<Eye className="h-4 w-4" />}
              />
              <QuickStatsCard
                title="Posts"
                value="23"
                change={{ value: 8, type: 'increase', period: 'last month' }}
                icon={<MessageCircle className="h-4 w-4" />}
              />
              <QuickStatsCard
                title="Favorites"
                value="156"
                icon={<Heart className="h-4 w-4" />}
                color="text-red-500"
              />
              <QuickStatsCard
                title="Auctions Won"
                value="5"
                change={{ value: 2, type: 'increase', period: 'last month' }}
                icon={<Gavel className="h-4 w-4" />}
                color="text-green-500"
              />
            </div>

            {/* Account Type Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Account Type</CardTitle>
              </CardHeader>
              <CardContent>
                <AccountTypeSelector
                  selectedType={selectedAccountType}
                  onSelectType={handleAccountTypeSelect}
                />
                {selectedAccountType !== profile?.account_type && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800 mb-3">
                      You've selected a different account type. Click below to update your account.
                    </p>
                    <Button 
                      onClick={handleAccountTypeChange}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Update Account Type
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Subscription Management for Bidders */}
            {profile?.account_type === 'bidder' && (
              <SubscriptionManager />
            )}

            {/* Activity Feed */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ActivityFeed activities={sampleActivities} maxItems={10} />
              
              <Card>
                <CardHeader>
                  <CardTitle>Recent Interactions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center py-8 text-gray-500">
                      <p className="text-sm">No recent interactions</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="wallet">
          <DigitalWallet />
        </TabsContent>

        <TabsContent value="rewards">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5" />
                  Your Level
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center space-y-4">
                  <div className="text-4xl font-bold text-yellow-600">Level 1</div>
                  <p className="text-gray-600">Beginner</p>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-yellow-600 h-2 rounded-full" style={{ width: '20%' }}></div>
                  </div>
                  <p className="text-sm text-gray-500">200 XP to next level</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Achievements & Badges</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-gray-500">
                  <Award className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No achievements yet</p>
                  <p className="text-sm mt-2">Stay active to earn badges!</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Quick Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">App Settings & Privacy</h4>
                    <p className="text-sm text-muted-foreground">
                      Manage notifications, privacy, and account preferences
                    </p>
                  </div>
                  <Button asChild>
                    <a href="/profile/settings">
                      <Settings className="h-4 w-4 mr-2" />
                      Open Settings
                    </a>
                  </Button>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Full Name</label>
                    <p className="text-gray-900">{profile?.full_name || 'Not set'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Email</label>
                    <p className="text-gray-900">{profile?.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Phone</label>
                    <p className="text-gray-900">{profile?.phone || 'Not set'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Account Type</label>
                    <p className="text-gray-900 capitalize">{profile?.account_type?.replace('_', ' ') || 'Not set'}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ProfilePage;
