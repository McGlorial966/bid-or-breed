
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Gavel, Clock, DollarSign, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

interface BidSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  bid: {
    id: string;
    title: string;
    currentBid: string;
    myBid: string;
    timeRemaining: string;
    status: string;
    image: string;
    placedAt: string;
    auctionEndDate: string;
  };
  onCloseBid: (bidId: string) => void;
}

const BidSummaryModal: React.FC<BidSummaryModalProps> = ({
  isOpen,
  onClose,
  bid,
  onCloseBid
}) => {
  const handleCloseBid = () => {
    onCloseBid(bid.id);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gavel className="w-5 h-5 text-bidbreed-purple" />
            Bid Summary
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Animal Image and Title */}
          <div className="flex items-center gap-4">
            <img 
              src={bid.image} 
              alt={bid.title}
              className="w-16 h-16 rounded-lg object-cover"
            />
            <div>
              <h3 className="font-semibold text-gray-900">{bid.title}</h3>
              <Badge 
                variant={bid.status === 'active' ? 'default' : 'destructive'}
                className={bid.status === 'active' ? 'bg-green-100 text-green-800' : ''}
              >
                {bid.status === 'active' ? 'Winning' : 'Outbid'}
              </Badge>
            </div>
          </div>

          {/* Bid Details */}
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-1">
                  <DollarSign className="w-4 h-4" />
                  Your Bid
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-xl font-bold text-bidbreed-purple">{bid.myBid}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-1">
                  <Gavel className="w-4 h-4" />
                  Current High
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-xl font-bold text-gray-900">{bid.currentBid}</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-1">
                <Clock className="w-4 h-4" />
                Time Remaining
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-lg font-semibold text-orange-600">{bid.timeRemaining}</p>
              <p className="text-sm text-gray-600">
                Ends {format(new Date(bid.auctionEndDate), 'MMM dd, yyyy at HH:mm')}
              </p>
            </CardContent>
          </Card>

          {/* Bid History */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Bid Details</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Placed:</span>
                  <span>{format(new Date(bid.placedAt), 'MMM dd, HH:mm')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className={bid.status === 'active' ? 'text-green-600' : 'text-red-600'}>
                    {bid.status === 'active' ? 'Currently Winning' : 'Outbid'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button 
              variant="outline" 
              onClick={onClose}
              className="flex-1"
            >
              Keep Watching
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleCloseBid}
              className="flex-1"
            >
              <AlertCircle className="w-4 h-4 mr-2" />
              Close Bid
            </Button>
          </div>

          <p className="text-xs text-gray-500 text-center">
            Closing a bid will move it to your bid history and stop notifications.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BidSummaryModal;
