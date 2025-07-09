import React from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  Settings, 
  Shield, 
  Bell, 
  Users, 
  Database, 
  Mail,
  Globe,
  Lock
} from 'lucide-react';

const AdminSettings = () => {
  const settingsCategories = [
    {
      title: 'System Settings',
      icon: Settings,
      settings: [
        { name: 'Maintenance Mode', description: 'Put the platform in maintenance mode', enabled: false },
        { name: 'User Registration', description: 'Allow new user registrations', enabled: true },
        { name: 'Email Verification', description: 'Require email verification for new accounts', enabled: true },
      ]
    },
    {
      title: 'Security',
      icon: Shield,
      settings: [
        { name: 'Two-Factor Authentication', description: 'Require 2FA for admin accounts', enabled: true },
        { name: 'Session Timeout', description: 'Auto-logout inactive sessions', enabled: true },
        { name: 'IP Whitelist', description: 'Restrict admin access to specific IPs', enabled: false },
      ]
    },
    {
      title: 'Notifications',
      icon: Bell,
      settings: [
        { name: 'Email Notifications', description: 'Send admin notifications via email', enabled: true },
        { name: 'Slack Integration', description: 'Send alerts to Slack channel', enabled: false },
        { name: 'Real-time Alerts', description: 'Show real-time system alerts', enabled: true },
      ]
    }
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Admin Settings</h1>
          <p className="text-slate-600 mt-2">Configure platform settings and preferences</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {settingsCategories.map((category, categoryIndex) => {
            const Icon = category.icon;
            return (
              <Card key={categoryIndex}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Icon className="h-5 w-5 text-blue-600" />
                    {category.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {category.settings.map((setting, settingIndex) => (
                    <div key={settingIndex} className="flex items-center justify-between space-x-3">
                      <div className="flex-1">
                        <Label className="text-sm font-medium">{setting.name}</Label>
                        <p className="text-xs text-slate-600 mt-1">{setting.description}</p>
                      </div>
                      <Switch defaultChecked={setting.enabled} />
                    </div>
                  ))}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-blue-600" />
                Database Management
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Database Backup</Label>
                <p className="text-sm text-slate-600">Last backup: 2 hours ago</p>
                <Button variant="outline" size="sm">
                  Create Backup Now
                </Button>
              </div>
              <div className="space-y-2">
                <Label>Data Cleanup</Label>
                <p className="text-sm text-slate-600">Remove old logs and temporary data</p>
                <Button variant="outline" size="sm">
                  Run Cleanup
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5 text-blue-600" />
                Email Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>SMTP Settings</Label>
                <p className="text-sm text-slate-600">Configure email delivery settings</p>
                <Button variant="outline" size="sm">
                  Configure SMTP
                </Button>
              </div>
              <div className="space-y-2">
                <Label>Email Templates</Label>
                <p className="text-sm text-slate-600">Customize email templates</p>
                <Button variant="outline" size="sm">
                  Edit Templates
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;