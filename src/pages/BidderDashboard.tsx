import React, { useState, useEffect } from 'react';
import ResponsiveLayout from '@/components/ResponsiveLayout';
import CreateBusinessProfileModal from '@/components/CreateBusinessProfileModal';
import BidderSubscriptionGuard from '@/components/BidderSubscriptionGuard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Gavel, 
  Eye, 
  BarChart3, 
  DollarSign, 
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
import { useBidderDashboardStats } from '@/hooks/useDashboardStats';

const BidderDashboardContent = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [hasBusinessProfile, setHasBusinessProfile] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [showCreateBusiness, setShowCreateBusiness] = useState(false);

  // Real-time stats and bids
  const { stats, recentBids, isLoading: statsLoading } = useBidderDashboardStats();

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
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'outbid':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'won':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'lost':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  return (
    <ResponsiveLayout showFooter={false}>
      {/* Header Section */}
      <section className="bg-primary text-primary-foreground py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(-1)}
              className="text-primary-foreground hover:bg-primary-foreground/20 p-2 mr-3"
            >
              <ArrowLeft size={20} />
            </Button>
          </div>
          <div className="text-center">
            <h1 className="text-2xl md:text-4xl font-bold mb-2">Bidder Dashboard</h1>
            <p className="text-sm md:text-xl text-primary-foreground/90 max-w-2xl mx-auto">
              Track your bids, manage your auction activities, and grow your business
            </p>
          </div>
        </div>
      </section>

      {/* Business Profile Alert */}
      {!isLoadingProfile && !hasBusinessProfile && (
        <section className="py-4 bg-blue-50 dark:bg-blue-950 border-b">
          <div className="container mx-auto px-4">
            <Card className="bg-blue-100 dark:bg-blue-900/50 border-blue-300 dark:border-blue-700">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-blue-800 dark:text-blue-200">Register Your Business</h3>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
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
      <section className="py-6 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {statsLoading ? (
              <>
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i} className="text-center">
                    <CardContent className="pt-6">
                      <Skeleton className="h-5 w-5 mx-auto mb-2" />
                      <Skeleton className="h-8 w-16 mx-auto mb-2" />
                      <Skeleton className="h-4 w-20 mx-auto" />
                    </CardContent>
                  </Card>
                ))}
              </>
            ) : (
              <>
                <Card className="text-center">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-center mb-2">
                      <Gavel className="h-5 w-5 text-primary" />
                    </div>
                    <div className="text-2xl font-bold">{stats.activeBids}</div>
                    <p className="text-sm text-muted-foreground">Active Bids</p>
                  </CardContent>
                </Card>
                
                <Card className="text-center">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-center mb-2">
                      <DollarSign className="h-5 w-5 text-primary" />
                    </div>
                    <div className="text-2xl font-bold">${stats.totalSpent.toLocaleString()}</div>
                    <p className="text-sm text-muted-foreground">Total Spent</p>
                  </CardContent>
                </Card>
                
                <Card className="text-center">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-center mb-2">
                      <Award className="h-5 w-5 text-primary" />
                    </div>
                    <div className="text-2xl font-bold">{stats.auctionsWon}</div>
                    <p className="text-sm text-muted-foreground">Auctions Won</p>
                  </CardContent>
                </Card>
                
                <Card className="text-center">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-center mb-2">
                      <TrendingUp className="h-5 w-5 text-primary" />
                    </div>
                    <div className="text-2xl font-bold">{stats.successRate}%</div>
                    <p className="text-sm text-muted-foreground">Success Rate</p>
                  </CardContent>
                </Card>
              </>
            )}
          </div>

          {/* Quick Actions */}
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button 
                className="h-16 flex flex-col gap-1 rounded-full"
                onClick={() => navigate('/auctions')}
              >
                <Gavel className="h-5 w-5" />
                <span className="text-xs">Browse Auctions</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-16 flex flex-col gap-1 rounded-full"
              >
                <BarChart3 className="h-5 w-5" />
                <span className="text-xs">Analytics</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-16 flex flex-col gap-1 rounded-full"
              >
                <Eye className="h-5 w-5" />
                <span className="text-xs">Watchlist</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-16 flex flex-col gap-1 rounded-full"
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
              {statsLoading ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <Skeleton className="w-16 h-16 rounded-lg" />
                          <div className="flex-1">
                            <Skeleton className="h-5 w-48 mb-2" />
                            <Skeleton className="h-4 w-32" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : recentBids.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center">
                    <Gavel className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No active bids yet.</p>
                    <Button className="mt-4" onClick={() => navigate('/auctions')}>
                      Browse Auctions
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                recentBids.filter(bid => bid.status === 'winning' || bid.status === 'outbid').map(bid => (
                  <Card key={bid.id}>
                    <CardContent className="p-4">
                      <div className="flex flex-col md:flex-row md:items-center gap-4">
                        <div className="w-full md:w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                          <Gavel className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <div className="flex-1 space-y-2">
                          <h3 className="font-semibold text-sm md:text-base">{bid.animalName}</h3>
                          <div className="grid grid-cols-3 gap-2 text-xs md:text-sm">
                            <div>
                              <p className="text-muted-foreground">Your Bid</p>
                              <p className="font-bold text-primary">${bid.amount.toLocaleString()}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Status</p>
                              <Badge className={getStatusColor(bid.status)}>
                                {bid.status}
                              </Badge>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Time Left</p>
                              <p className="font-semibold flex items-center">
                                <Clock className="h-3 w-3 mr-1" />
                                {bid.timeLeft || 'Ended'}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-row md:flex-col items-center md:items-end gap-2 mt-2 md:mt-0">
                          <Button 
                            size="sm" 
                            onClick={() => navigate(`/auctions/${bid.auctionId}`)}
                          >
                            <Gavel className="h-4 w-4 mr-1" />
                            View Auction
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
            
            <TabsContent value="history" className="mt-6">
              {recentBids.filter(bid => bid.status === 'won' || bid.status === 'lost').length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center">
                    <p className="text-muted-foreground">No bid history yet.</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {recentBids.filter(bid => bid.status === 'won' || bid.status === 'lost').map(bid => (
                    <Card key={bid.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold">{bid.animalName}</h3>
                            <p className="text-sm text-muted-foreground">${bid.amount.toLocaleString()}</p>
                          </div>
                          <Badge className={getStatusColor(bid.status)}>
                            {bid.status}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="watchlist" className="mt-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <Eye className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Your watched auctions will appear here.</p>
                  <Button className="mt-4" variant="outline" onClick={() => navigate('/auctions')}>
                    Browse Auctions
                  </Button>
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

// Wrap with subscription guard
const BidderDashboard = () => {
  return (
    <BidderSubscriptionGuard>
      <BidderDashboardContent />
    </BidderSubscriptionGuard>
  );
};

export default BidderDashboard;
