import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import AccountTypeSelector from './AccountTypeSelector';
import SubscriptionManager from './SubscriptionManager';
import QuickStatsCard from './QuickStatsCard';
import DigitalWallet from './DigitalWallet';
import ProfilePhotoUpload from './ProfilePhotoUpload';
import RewardsSystem from './RewardsSystem';
import { useProfileStats } from '@/hooks/useProfileStats';
import { useUserActivities } from '@/hooks/useUserActivities';
import MyPostsList from './posts/MyPostsList';
import { 
  User, 
  MapPin, 
  Phone, 
  Edit, 
  Save, 
  X,
  Heart,
  Eye,
  FileText,
  Users,
  Wallet,
  Trophy,
  Settings
} from 'lucide-react';
import { useAuth, type AccountType } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const ProfilePage = () => {
  const { profile, user, isAuthenticated, updateAccountType, refreshProfile } = useAuth();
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
    location: profile?.address || '',
    website: ''
  });

  // Real-time stats and activities
  const { stats, isLoading: statsLoading } = useProfileStats(user?.id);
  const { activities, isLoading: activitiesLoading } = useUserActivities(user?.id, 10);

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
          address: editForm.location,
          website_url: editForm.website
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

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = now.getTime() - time.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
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
                    <AvatarImage src={profile?.profile_image_url || ''} key={profile?.profile_image_url} />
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
                  <p className="text-muted-foreground">{profile?.email}</p>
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
                    className="bg-primary hover:bg-primary/90"
                    disabled={isSaving}
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center text-muted-foreground">
                    <Phone className="h-4 w-4 mr-2" />
                    <span>{profile?.phone || 'No phone number'}</span>
                  </div>
                  <div className="flex items-center text-muted-foreground">
                    <MapPin className="h-4 w-4 mr-2" />
                    <span>{profile?.address || 'No location set'}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats - Real-time data */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statsLoading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-4 w-20 mb-2" />
                  <Skeleton className="h-8 w-12" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <>
            <QuickStatsCard
              title="Posts"
              value={stats.posts}
              icon={<FileText className="h-4 w-4" />}
              color="text-blue-500"
            />
            <QuickStatsCard
              title="Profile Views"
              value={stats.profileViews}
              icon={<Eye className="h-4 w-4" />}
              color="text-green-500"
            />
            <QuickStatsCard
              title="Favorites"
              value={stats.favorites}
              icon={<Heart className="h-4 w-4" />}
              color="text-red-500"
            />
            <QuickStatsCard
              title="Followers"
              value={stats.followers}
              icon={<Users className="h-4 w-4" />}
              color="text-purple-500"
            />
          </>
        )}
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="posts" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Posts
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

        <TabsContent value="posts">
          <MyPostsList userId={user?.id} />
        </TabsContent>


        <TabsContent value="profile">
          <div className="space-y-6">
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
                  <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                    <p className="text-sm text-blue-800 dark:text-blue-200 mb-3">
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

            {/* Activity Feed - Real-time data */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                {activitiesLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-start gap-3">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="flex-1">
                          <Skeleton className="h-4 w-3/4 mb-2" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : activities.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No recent activity yet.</p>
                    <p className="text-sm mt-1">Your activities will appear here as you use the platform.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activities.map((activity) => {
                      const IconComponent = activity.icon;
                      return (
                        <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                          <div className={`p-2 rounded-full bg-muted ${activity.color}`}>
                            <IconComponent className="h-4 w-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm">{activity.title}</p>
                            <p className="text-xs text-muted-foreground">{activity.description}</p>
                            {activity.user && (
                              <div className="flex items-center gap-2 mt-1">
                                <Avatar className="h-5 w-5">
                                  <AvatarImage src={activity.user.avatar} />
                                  <AvatarFallback>{activity.user.name[0]}</AvatarFallback>
                                </Avatar>
                                <span className="text-xs">{activity.user.name}</span>
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <span className="text-xs text-muted-foreground">
                              {getTimeAgo(activity.timestamp)}
                            </span>
                            {activity.amount && (
                              <p className="text-sm font-semibold text-green-600">
                                ${activity.amount.toLocaleString()}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="wallet">
          <DigitalWallet />
        </TabsContent>

        <TabsContent value="rewards">
          <RewardsSystem />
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
                    <label className="text-sm font-medium">Full Name</label>
                    <p className="text-foreground">{profile?.full_name || 'Not set'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <p className="text-foreground">{profile?.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Phone</label>
                    <p className="text-foreground">{profile?.phone || 'Not set'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Account Type</label>
                    <p className="text-foreground capitalize">{profile?.account_type?.replace('_', ' ') || 'Not set'}</p>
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
