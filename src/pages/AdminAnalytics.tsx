
import React from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, Users, TrendingUp, DollarSign } from 'lucide-react';

const AdminAnalytics = () => {
  const analyticsData = [
    { title: 'Total Users', value: '1,247', change: '+12%', icon: Users },
    { title: 'Revenue', value: '$45,231', change: '+23%', icon: DollarSign },
    { title: 'Growth Rate', value: '18.2%', change: '+5.4%', icon: TrendingUp },
    { title: 'Active Sessions', value: '89', change: '+8%', icon: BarChart3 },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Analytics Dashboard</h1>
          <p className="text-slate-600 mt-2">Platform performance and user insights</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {analyticsData.map((item, index) => {
            const Icon = item.icon;
            return (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-600">{item.title}</p>
                      <p className="text-2xl font-bold text-slate-800">{item.value}</p>
                      <p className="text-sm text-green-600 font-medium">{item.change}</p>
                    </div>
                    <Icon className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Detailed Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12">
              <BarChart3 className="h-16 w-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600">Advanced analytics charts and reports will be displayed here</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminAnalytics;
