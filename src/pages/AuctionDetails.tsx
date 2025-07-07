
import React from 'react';
import { useParams } from 'react-router-dom';
import BiddingInterface from '@/components/BiddingInterface';
import PetPortfolio from '@/components/PetPortfolio';
import TrustSafety from '@/components/TrustSafety';
import ScrollAnimatedCard from '@/components/ScrollAnimatedCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MessageCircle, Phone } from 'lucide-react';

const AuctionDetails = () => {
  const { id } = useParams();
  
  // Sample auction data
  const auctionData = {
    id: id || '1',
    currentBid: 2850,
    minBidIncrement: 100,
    timeRemaining: '2h 15m',
    isLive: true,
    bidHistory: [
      { id: '1', bidder: 'User123', amount: 2850, timestamp: '2 minutes ago' },
      { id: '2', bidder: 'PetLover', amount: 2750, timestamp: '5 minutes ago' },
      { id: '3', bidder: 'DogFan99', amount: 2650, timestamp: '8 minutes ago' },
    ]
  };

  return (
    <div className="min-h-screen">
      <main className="px-4 py-6 relative">
        <div className="max-w-sm mx-auto">
          <Tabs defaultValue="auction" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3 text-xs">
              <TabsTrigger value="auction">Auction</TabsTrigger>
              <TabsTrigger value="pet">Pet Details</TabsTrigger>
              <TabsTrigger value="safety">Safety</TabsTrigger>
            </TabsList>

            <TabsContent value="auction">
              <BiddingInterface
                auctionId={auctionData.id}
                currentBid={auctionData.currentBid}
                minBidIncrement={auctionData.minBidIncrement}
                timeRemaining={auctionData.timeRemaining}
                bidHistory={auctionData.bidHistory}
                isLive={auctionData.isLive}
              />
            </TabsContent>

            <TabsContent value="pet" className="space-y-4 pb-20">
              <div className="relative">
                <PetPortfolio petId={auctionData.id} />
                
                {/* Scroll Animated Contact Breeder Card */}
                <ScrollAnimatedCard 
                  className="fixed bottom-4 left-4 right-4 z-40 max-w-sm mx-auto"
                  fadeThreshold={200}
                >
                  <Card className="bg-white shadow-lg border-2 border-bidbreed-purple">
                    <CardContent className="p-4">
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          className="flex-1 bg-bidbreed-purple hover:bg-bidbreed-deep-purple"
                        >
                          <MessageCircle className="h-4 w-4 mr-2" />
                          Message
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="flex-1 border-bidbreed-purple text-bidbreed-purple hover:bg-bidbreed-purple hover:text-white"
                        >
                          <Phone className="h-4 w-4 mr-2" />
                          Call
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </ScrollAnimatedCard>
              </div>
            </TabsContent>

            <TabsContent value="safety">
              <TrustSafety 
                currentBid={auctionData.currentBid}
                auctionId={auctionData.id}
              />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default AuctionDetails;
