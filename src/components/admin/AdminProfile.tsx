
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/context/AuthContext';
import { 
  Shield, 
  Users, 
  BarChart3, 
  Award, 
  Calendar,
  MapPin,
  Mail,
  Phone,
  Edit,
  Settings,
  Activity,
  TrendingUp,
  UserCheck,
  Clock
} from 'lucide-react';

const AdminProfile = () => {
  const { profile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  const adminStats = [
    { label: 'Total Users', value: '1,247', icon: Users, change: '+12%', color: 'text-blue-600' },
    { label: 'Active Today', value: '89', icon: Activity, change: '+5%', color: 'text-green-600' },
    { label: 'Pending Approvals', value: '23', icon: UserCheck, change: '+2', color: 'text-orange-600' },
    { label: 'System Uptime', value: '99.9%', icon: TrendingUp, change: 'Stable', color: 'text-emerald-600' },
  ];

  const recentActivities = [
    { action: 'Approved breeder verification', user: 'John Doe', time: '2 hours ago', type: 'approval' },
    { action: 'Created new user invitation', user: 'System', time: '4 hours ago', type: 'invitation' },
    { action: 'Updated system settings', user: 'Admin', time: '1 day ago', type: 'system' },
    { action: 'Generated monthly report', user: 'System', time: '2 days ago', type: 'report' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Profile Header - LinkedIn Style */}
      <Card className="overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700"></div>
        <CardContent className="relative px-6 pb-6">
          <div className="flex flex-col md:flex-row items-start md:items-end space-y-4 md:space-y-0 md:space-x-6 -mt-16">
            <Avatar className="h-32 w-32 border-4 border-white shadow-xl">
              <AvatarImage src={profile?.profile_image_url || ''} />
              <AvatarFallback className="text-2xl bg-white text-blue-700 font-bold">
                {profile?.full_name?.charAt(0) || profile?.email?.charAt(0) || 'A'}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 md:mb-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
                    {profile?.full_name || 'Admin User'}
                    <Badge className="bg-blue-100 text-blue-800 flex items-center gap-1">
                      <Shield className="h-3 w-3" />
                      Administrator
                    </Badge>
                  </h1>
                  <p className="text-xl text-slate-600 mt-1">System Administrator</p>
                  <p className="text-slate-500 mt-2">Bid & Breed Platform</p>
                </div>
                
                <div className="flex items-center space-x-2 mt-4 md:mt-0">
                  <Button variant="outline" size="sm">
                    <Settings className="h-4 w-4 mr-2" />
                    Settings
                  </Button>
                  <Button 
                    onClick={() => setIsEditing(!isEditing)}
                    size="sm"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="flex items-center text-slate-600">
                  <Mail className="h-4 w-4 mr-2" />
                  <span>{profile?.email}</span>
                </div>
                <div className="flex items-center text-slate-600">
                  <Phone className="h-4 w-4 mr-2" />
                  <span>{profile?.phone || 'Not provided'}</span>
                </div>
                <div className="flex items-center text-slate-600">
                  <MapPin className="h-4 w-4 mr-2" />
                  <span>{profile?.address || 'Location not set'}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Admin Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {adminStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">{stat.label}</p>
                  <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
                  <p className={`text-sm ${stat.color} font-medium`}>{stat.change}</p>
                </div>
                <Icon className={`h-8 w-8 ${stat.color}`} />
              </div>
            </Card>
          );
        })}
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivities.map((activity, index) => (
                    <div key={index} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-slate-50">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-800">{activity.action}</p>
                        <p className="text-xs text-slate-600">{activity.user} • {activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Admin Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-3 rounded-lg bg-blue-50">
                    <Shield className="h-8 w-8 text-blue-600" />
                    <div>
                      <p className="font-medium text-slate-800">Platform Guardian</p>
                      <p className="text-sm text-slate-600">Maintaining 99%+ uptime</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 rounded-lg bg-green-50">
                    <Users className="h-8 w-8 text-green-600" />
                    <div>
                      <p className="font-medium text-slate-800">Community Builder</p>
                      <p className="text-sm text-slate-600">1000+ users managed</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle>Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {recentActivities.map((activity, index) => (
                  <div key={index} className="flex items-start space-x-4">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <Clock className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="flex-1 pb-4 border-b border-slate-100 last:border-0">
                      <p className="font-medium text-slate-800">{activity.action}</p>
                      <p className="text-sm text-slate-600 mt-1">{activity.user} • {activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Admin Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <BarChart3 className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">Advanced analytics dashboard coming soon</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Admin Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 border border-slate-200 rounded-lg">
                  <h3 className="font-medium text-slate-800">Account Security</h3>
                  <p className="text-sm text-slate-600 mt-1">Manage your admin account security settings</p>
                </div>
                <div className="p-4 border border-slate-200 rounded-lg">
                  <h3 className="font-medium text-slate-800">Notification Preferences</h3>
                  <p className="text-sm text-slate-600 mt-1">Configure admin notification settings</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminProfile;
