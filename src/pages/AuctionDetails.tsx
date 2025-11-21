
import React, { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import BiddingInterface from '@/components/BiddingInterface';
import PetPortfolio from '@/components/PetPortfolio';
import TrustSafety from '@/components/TrustSafety';
import ScrollAnimatedCard from '@/components/ScrollAnimatedCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MessageCircle, Phone } from 'lucide-react';
import { useAuctionDetails } from '@/hooks/useBidding';

const AuctionDetails = () => {
  const { id } = useParams();
  const { data: auctionDetails, isLoading } = useAuctionDetails(id || '');

  const calculateTimeRemaining = (endTime: string) => {
    const end = new Date(endTime);
    const now = new Date();
    const diff = end.getTime() - now.getTime();
    
    if (diff <= 0) return 'Ended';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}d ${hours % 24}h`;
    }
    
    return `${hours}h ${minutes}m`;
  };

  const auction = useMemo(() => {
    if (!auctionDetails) return null;
    return (auctionDetails as any).auction;
  }, [auctionDetails]);

  if (isLoading || !auction) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Loading auction details...</p>
        </div>
      </div>
    );
  }

  const animalId = (auctionDetails as any).animal?.id || id || '1';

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
                auctionId={auction.id}
                currentBid={auction.current_bid}
                minBidIncrement={auction.bid_increment}
                timeRemaining={calculateTimeRemaining(auction.end_time)}
                isLive={auction.status === 'live'}
              />
            </TabsContent>

            <TabsContent value="pet" className="space-y-4 pb-20">
              <div className="relative">
                <PetPortfolio petId={animalId} />
                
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
              <TrustSafety />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default AuctionDetails;
