
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp, Eye, Users, DollarSign } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface AnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AnalyticsModal: React.FC<AnalyticsModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState({
    totalViews: 0,
    totalInquiries: 0,
    totalListings: 0,
    conversionRate: 0,
    monthlyViews: [] as { month: string; views: number }[],
    topPerformingAnimals: [] as { name: string; views: number; inquiries: number }[]
  });

  useEffect(() => {
    if (user && isOpen) {
      fetchAnalytics();
    }
  }, [user, isOpen]);

  const fetchAnalytics = async () => {
    try {
      // Fetch animals data
      const { data: animals, error: animalsError } = await supabase
        .from('animals')
        .select('*')
        .eq('breeder_id', user?.id);

      if (animalsError) throw animalsError;

      // Fetch inquiries data
      const { data: inquiries, error: inquiriesError } = await supabase
        .from('inquiries')
        .select('*')
        .eq('breeder_id', user?.id);

      if (inquiriesError) throw inquiriesError;

      // Calculate analytics
      const totalViews = animals?.reduce((sum, animal) => sum + (animal.views_count || 0), 0) || 0;
      const totalInquiries = inquiries?.length || 0;
      const totalListings = animals?.length || 0;
      const conversionRate = totalViews > 0 ? ((totalInquiries / totalViews) * 100) : 0;

      // Mock monthly data for demonstration
      const monthlyViews = [
        { month: 'Jan', views: 120 },
        { month: 'Feb', views: 180 },
        { month: 'Mar', views: 240 },
        { month: 'Apr', views: 320 },
        { month: 'May', views: 280 },
        { month: 'Jun', views: 350 }
      ];

      // Top performing animals
      const topPerformingAnimals = animals
        ?.sort((a, b) => (b.views_count || 0) - (a.views_count || 0))
        .slice(0, 5)
        .map(animal => ({
          name: animal.name,
          views: animal.views_count || 0,
          inquiries: inquiries?.filter(inq => inq.animal_id === animal.id).length || 0
        })) || [];

      setAnalytics({
        totalViews,
        totalInquiries,
        totalListings,
        conversionRate: Math.round(conversionRate * 100) / 100,
        monthlyViews,
        topPerformingAnimals
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Analytics Dashboard</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Eye className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="text-sm text-gray-600">Total Views</p>
                    <p className="text-2xl font-bold">{analytics.totalViews}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-sm text-gray-600">Inquiries</p>
                    <p className="text-2xl font-bold">{analytics.totalInquiries}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-purple-600" />
                  <div>
                    <p className="text-sm text-gray-600">Active Listings</p>
                    <p className="text-2xl font-bold">{analytics.totalListings}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-orange-600" />
                  <div>
                    <p className="text-sm text-gray-600">Conversion Rate</p>
                    <p className="text-2xl font-bold">{analytics.conversionRate}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Monthly Views Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Views Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analytics.monthlyViews}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="views" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Top Performing Animals */}
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Animals</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.topPerformingAnimals}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="views" fill="#8884d8" />
                  <Bar dataKey="inquiries" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AnalyticsModal;
