
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Gavel, Clock, Users, DollarSign, TrendingUp } from 'lucide-react';
import { useBidHistory, usePlaceBid } from '@/hooks/useBidding';

interface BiddingInterfaceProps {
  auctionId: string;
  currentBid: number;
  minBidIncrement: number;
  timeRemaining: string;
  isLive: boolean;
}

const BiddingInterface = ({
  auctionId,
  currentBid,
  minBidIncrement,
  timeRemaining,
  isLive
}: BiddingInterfaceProps) => {
  const [bidAmount, setBidAmount] = useState(currentBid + minBidIncrement);
  
  const { data: bidHistory = [], isLoading: isLoadingHistory } = useBidHistory(auctionId);
  const { placeBid, isSubmitting } = usePlaceBid();

  useEffect(() => {
    setBidAmount(currentBid + minBidIncrement);
  }, [currentBid, minBidIncrement]);

  const handlePlaceBid = async () => {
    await placeBid(auctionId, bidAmount);
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-4 px-4">
      {/* Current Bid Status - Mobile Optimized */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Gavel className="h-5 w-5 text-bidbreed-purple" />
            Auction Status
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="text-center p-3 bg-bidbreed-light-gray rounded-lg">
              <div className="text-2xl font-bold text-bidbreed-purple">${currentBid}</div>
              <div className="text-sm text-gray-600">Current Bid</div>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{timeRemaining}</div>
              <div className="text-sm text-gray-600">Time Left</div>
            </div>
          </div>
            <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-xl font-bold text-green-600">
                {isLoadingHistory ? '...' : bidHistory.length}
              </div>
              <div className="text-sm text-gray-600">Total Bids</div>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <Badge variant={isLive ? "default" : "secondary"} className="text-sm">
                {isLive ? "Live" : "Ended"}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mobile Bidding Interface */}
      {isLive && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Place Your Bid</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            <div>
              <Input
                type="number"
                placeholder="Enter bid amount"
                value={bidAmount}
                onChange={(e) => setBidAmount(Number(e.target.value))}
                min={currentBid + minBidIncrement}
                className="h-12 text-lg"
              />
              <p className="text-sm text-gray-600 mt-2">
                Minimum bid: ${currentBid + minBidIncrement}
              </p>
            </div>
            <Button 
              onClick={handlePlaceBid}
              disabled={isSubmitting || !isLive}
              className="w-full h-12 text-base bg-bidbreed-purple hover:bg-bidbreed-deep-purple"
            >
              {isSubmitting ? "Placing..." : "Place Bid"}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Mobile Bid History */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <TrendingUp className="h-5 w-5" />
            Recent Bids
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-3 max-h-60 overflow-y-auto">
            {isLoadingHistory ? (
              <div className="text-center text-gray-500 py-4">Loading bids...</div>
            ) : bidHistory.length === 0 ? (
              <div className="text-center text-gray-500 py-4">No bids yet. Be the first!</div>
            ) : (
              bidHistory.slice(0, 10).map((bid) => (
                <div key={bid.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={bid.bidder.profile_image_url} />
                      <AvatarFallback className="text-xs">
                        {bid.bidder.full_name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium text-sm">{bid.bidder.full_name}</div>
                      <div className="text-xs text-gray-600">
                        {formatTimestamp(bid.created_at)}
                        {bid.is_auto_bid && (
                          <span className="ml-1 text-blue-600">(Auto)</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-lg font-bold text-bidbreed-purple">
                    ${bid.amount.toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BiddingInterface;
