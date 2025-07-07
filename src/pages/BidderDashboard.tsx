
import React, { useState, useEffect } from 'react';
import ResponsiveLayout from '@/components/ResponsiveLayout';
import CreateBusinessProfileModal from '@/components/CreateBusinessProfileModal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Gavel, 
  Eye, 
  BarChart3, 
  DollarSign, 
  Users, 
  Calendar, 
  ArrowLeft, 
  Building,
  TrendingUp,
  Clock,
  Award
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const BidderDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [hasBusinessProfile, setHasBusinessProfile] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [showCreateBusiness, setShowCreateBusiness] = useState(false);

  const stats = {
    activeBids: 8,
    totalSpent: '$45,250',
    auctionsWon: 12,
    successRate: '75%'
  };

  const recentBids = [
    {
      id: '1',
      title: 'Premium German Shepherd',
      currentBid: '$2,500',
      status: 'winning',
      timeLeft: '2h 15m',
      image: 'https://images.unsplash.com/photo-1551717743-49959800b1f6?w=400'
    },
    {
      id: '2',
      title: 'Golden Retriever Puppy',
      currentBid: '$1,800',
      status: 'outbid',
      timeLeft: '1d 5h',
      image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400'
    }
  ];

  useEffect(() => {
    checkBusinessProfile();
  }, [user]);

  const checkBusinessProfile = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('business_profiles')
        .select('id')
        .eq('user_id', user.id)
        .eq('business_type', 'bidder')
        .single();

      setHasBusinessProfile(!!data);
    } catch (error) {
      console.error('Error checking business profile:', error);
    } finally {
      setIsLoadingProfile(false);
    }
  };

  const handleBusinessProfileSuccess = () => {
    setHasBusinessProfile(true);
    toast({
      title: "Success",
      description: "Your bidder profile has been created successfully!",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'winning':
        return 'bg-green-100 text-green-800';
      case 'outbid':
        return 'bg-red-100 text-red-800';
      case 'won':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <ResponsiveLayout showFooter={false}>
      {/* Header Section */}
      <section className="bg-bidbreed-purple text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(-1)}
              className="text-white hover:bg-white/20 p-2 mr-3"
            >
              <ArrowLeft size={20} />
            </Button>
          </div>
          <div className="text-center">
            <h1 className="text-2xl md:text-4xl font-bold mb-2">Bidder Dashboard</h1>
            <p className="text-sm md:text-xl text-white/90 max-w-2xl mx-auto">
              Track your bids, manage your auction activities, and grow your business
            </p>
          </div>
        </div>
      </section>

      {/* Business Profile Alert */}
      {!isLoadingProfile && !hasBusinessProfile && (
        <section className="py-4 bg-blue-50 border-b">
          <div className="container mx-auto px-4">
            <Card className="bg-blue-100 border-blue-300">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-blue-800">Register Your Business</h3>
                    <p className="text-sm text-blue-700">
                      Register your auction house, pet shop, or business to appear in our directory and connect with breeders.
                    </p>
                  </div>
                  <Button 
                    onClick={() => setShowCreateBusiness(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Building className="h-4 w-4 mr-2" />
                    Register Business
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      {/* Stats Cards */}
      <section className="py-6 bg-bidbreed-light-gray">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center mb-2">
                  <Gavel className="h-5 w-5 text-bidbreed-purple" />
                </div>
                <div className="text-2xl font-bold text-bidbreed-dark-text">{stats.activeBids}</div>
                <p className="text-sm text-gray-600">Active Bids</p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center mb-2">
                  <DollarSign className="h-5 w-5 text-bidbreed-purple" />
                </div>
                <div className="text-2xl font-bold text-bidbreed-dark-text">{stats.totalSpent}</div>
                <p className="text-sm text-gray-600">Total Spent</p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center mb-2">
                  <Award className="h-5 w-5 text-bidbreed-purple" />
                </div>
                <div className="text-2xl font-bold text-bidbreed-dark-text">{stats.auctionsWon}</div>
                <p className="text-sm text-gray-600">Auctions Won</p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center mb-2">
                  <TrendingUp className="h-5 w-5 text-bidbreed-purple" />
                </div>
                <div className="text-2xl font-bold text-bidbreed-dark-text">{stats.successRate}</div>
                <p className="text-sm text-gray-600">Success Rate</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-bidbreed-dark-text mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button 
                className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple h-16 flex flex-col gap-1 rounded-full"
                onClick={() => navigate('/auctions')}
              >
                <Gavel className="h-5 w-5" />
                <span className="text-xs">Browse Auctions</span>
              </Button>
              <Button 
                variant="outline" 
                className="border-bidbreed-purple text-bidbreed-purple hover:bg-bidbreed-purple hover:text-white h-16 flex flex-col gap-1 rounded-full"
              >
                <BarChart3 className="h-5 w-5" />
                <span className="text-xs">Analytics</span>
              </Button>
              <Button 
                variant="outline" 
                className="border-bidbreed-purple text-bidbreed-purple hover:bg-bidbreed-purple hover:text-white h-16 flex flex-col gap-1 rounded-full"
              >
                <Users className="h-5 w-5" />
                <span className="text-xs">Watchlist</span>
              </Button>
              <Button 
                variant="outline" 
                className="border-bidbreed-purple text-bidbreed-purple hover:bg-bidbreed-purple hover:text-white h-16 flex flex-col gap-1 rounded-full"
                onClick={() => setShowCreateBusiness(true)}
              >
                <Building className="h-5 w-5" />
                <span className="text-xs">Business</span>
              </Button>
            </div>
          </div>

          {/* Tabs Section */}
          <Tabs defaultValue="bids" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="bids">Active Bids</TabsTrigger>
              <TabsTrigger value="history">Bid History</TabsTrigger>
              <TabsTrigger value="watchlist">Watchlist</TabsTrigger>
            </TabsList>
            
            <TabsContent value="bids" className="space-y-4 mt-6">
              {recentBids.map(bid => (
                <Card key={bid.id}>
                  <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      <img 
                        src={bid.image} 
                        alt={bid.title}
                        className="w-full md:w-16 h-32 md:h-16 rounded-lg object-cover"
                      />
                      <div className="flex-1 space-y-2">
                        <h3 className="font-semibold text-bidbreed-dark-text text-sm md:text-base">{bid.title}</h3>
                        <div className="grid grid-cols-3 gap-2 text-xs md:text-sm">
                          <div>
                            <p className="text-gray-600">Current Bid</p>
                            <p className="font-bold text-bidbreed-purple">{bid.currentBid}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Status</p>
                            <Badge className={getStatusColor(bid.status)}>
                              {bid.status}
                            </Badge>
                          </div>
                          <div>
                            <p className="text-gray-600">Time Left</p>
                            <p className="font-semibold flex items-center">
                              <Clock className="h-3 w-3 mr-1" />
                              {bid.timeLeft}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-row md:flex-col items-center md:items-end gap-2 mt-2 md:mt-0">
                        <Button 
                          size="sm" 
                          className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple w-full md:w-auto"
                        >
                          <Gavel className="h-4 w-4 mr-1" />
                          Place Bid
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
            
            <TabsContent value="history" className="mt-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-gray-600">Your bidding history will appear here.</p>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="watchlist" className="mt-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-gray-600">Your watched auctions will appear here.</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Modals */}
      <CreateBusinessProfileModal
        isOpen={showCreateBusiness}
        onClose={() => setShowCreateBusiness(false)}
        businessType="bidder"
        onSuccess={handleBusinessProfileSuccess}
      />
    </ResponsiveLayout>
  );
};

export default BidderDashboard;
