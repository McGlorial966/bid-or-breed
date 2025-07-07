
import React, { useState } from 'react';
import ResponsiveLayout from '@/components/ResponsiveLayout';
import BidSummaryModal from '@/components/BidSummaryModal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Eye, Clock, Trophy, DollarSign, TrendingUp, Calendar, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

const BidderDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedBid, setSelectedBid] = useState<any>(null);
  const [showBidModal, setShowBidModal] = useState(false);
  
  const [activeBids, setActiveBids] = useState([
    {
      id: '1',
      title: 'Champion Bloodline German Shepherd',
      currentBid: '$2,850',
      myBid: '$2,500',
      timeRemaining: '2h 15m',
      status: 'active',
      image: 'https://images.unsplash.com/photo-1582562124811-c09040d0a901',
      placedAt: '2024-01-16T10:30:00Z',
      auctionEndDate: '2024-01-16T18:45:00Z'
    },
    {
      id: '2',
      title: 'Premium Holstein Dairy Cow',
      currentBid: '$4,200',
      myBid: '$4,000',
      timeRemaining: '4h 30m',
      status: 'outbid',
      image: 'https://images.unsplash.com/photo-1465379944081-7f47de8d74ac',
      placedAt: '2024-01-16T09:15:00Z',
      auctionEndDate: '2024-01-16T20:00:00Z'
    }
  ]);

  const [bidHistory, setBidHistory] = useState([
    {
      id: '3',
      title: 'Golden Retriever Puppy',
      finalBid: '$1,800',
      wonDate: '2024-01-15',
      status: 'completed'
    }
  ]);

  const stats = {
    activeBids: activeBids.length,
    totalSpent: '$12,450',
    auctionsWon: 5,
    successRate: '78%'
  };

  const handleViewBid = (bid: any) => {
    setSelectedBid(bid);
    setShowBidModal(true);
  };

  const handleCloseBid = (bidId: string) => {
    const bid = activeBids.find(b => b.id === bidId);
    if (bid) {
      setBidHistory(prev => [{
        id: bid.id,
        title: bid.title,
        finalBid: bid.myBid,
        wonDate: new Date().toISOString().split('T')[0],
        status: 'closed'
      }, ...prev]);

      setActiveBids(prev => prev.filter(b => b.id !== bidId));

      toast({
        title: "Bid Closed",
        description: "Your bid has been moved to history.",
      });
    }
  };

  return (
    <ResponsiveLayout showFooter={false}>
      {/* Header Section */}
      <section className="bg-bidbreed-brand-green text-white py-8">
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
            <h1 className="text-2xl md:text-4xl font-bold mb-2">Dashboard</h1>
            <p className="text-sm md:text-xl text-white/90 max-w-2xl mx-auto">
              Manage your bids and track your auction activity
            </p>
          </div>
        </div>
      </section>

      {/* Stats Cards */}
      <section className="py-6 bg-bidbreed-light-gray">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center mb-2">
                  <Clock className="h-5 w-5 text-bidbreed-purple" />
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
                  <Trophy className="h-5 w-5 text-bidbreed-purple" />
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

          {/* Tabs Section */}
          <Tabs defaultValue="active" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="active">Active Bids</TabsTrigger>
              <TabsTrigger value="history">Bid History</TabsTrigger>
              <TabsTrigger value="won">Won Auctions</TabsTrigger>
            </TabsList>
            
            <TabsContent value="active" className="space-y-4 mt-6">
              {activeBids.map(bid => (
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
                            <p className="text-gray-600">Your Bid</p>
                            <p className="font-semibold">{bid.myBid}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Time Left</p>
                            <p className="font-semibold">{bid.timeRemaining}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-row md:flex-col items-center md:items-end gap-2 mt-2 md:mt-0">
                        <Badge 
                          variant={bid.status === 'active' ? 'default' : 'destructive'}
                          className={bid.status === 'active' ? 'bg-green-100 text-green-800' : ''}
                        >
                          {bid.status === 'active' ? 'Winning' : 'Outbid'}
                        </Badge>
                        <Button 
                          size="sm" 
                          className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple w-full md:w-auto"
                          onClick={() => handleViewBid(bid)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
            
            <TabsContent value="history" className="space-y-4 mt-6">
              {bidHistory.map(bid => (
                <Card key={bid.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-bidbreed-dark-text">{bid.title}</h3>
                        <p className="text-sm text-gray-600">Closed on {bid.wonDate}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-bidbreed-purple">{bid.finalBid}</p>
                        <Badge className="bg-gray-100 text-gray-800">Closed</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
            
            <TabsContent value="won" className="mt-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <Trophy className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Your won auctions will appear here.</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Bid Summary Modal */}
      {selectedBid && (
        <BidSummaryModal
          isOpen={showBidModal}
          onClose={() => setShowBidModal(false)}
          bid={selectedBid}
          onCloseBid={handleCloseBid}
        />
      )}
    </ResponsiveLayout>
  );
};

export default BidderDashboard;
