
import React from 'react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Clock, 
  Users, 
  DollarSign, 
  Eye, 
  Heart, 
  TrendingUp,
  Award,
  MapPin
} from 'lucide-react';
import { useAuthGuard } from '@/hooks/useAuthGuard';

interface Auction {
  id: string;
  title: string;
  animal_name: string;
  animal_breed: string;
  current_bid: number;
  starting_bid: number;
  bid_count: number;
  time_remaining: string;
  status: 'live' | 'upcoming' | 'ended';
  image: string;
  breeder_name: string;
  breeder_avatar?: string;
  location: string;
  views: number;
  watchers: number;
  created_at: string;
}

interface EnhancedAuctionCardProps {
  auction: Auction;
  onViewDetails: (id: string) => void;
  onPlaceBid: (id: string) => void;
  onToggleWatch: (id: string) => void;
  isWatching: boolean;
}

const EnhancedAuctionCard: React.FC<EnhancedAuctionCardProps> = ({
  auction,
  onViewDetails,
  onPlaceBid,
  onToggleWatch,
  isWatching
}) => {
  const { requireAuth } = useAuthGuard();
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return 'bg-green-500 animate-pulse';
      case 'upcoming': return 'bg-blue-500';
      case 'ended': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'live': return 'LIVE';
      case 'upcoming': return 'UPCOMING';
      case 'ended': return 'ENDED';
      default: return status.toUpperCase();
    }
  };

  const isLive = auction.status === 'live';
  const isUpcoming = auction.status === 'upcoming';
  const hasEnded = auction.status === 'ended';

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
      <div className="relative">
        <img
          src={auction.image || '/placeholder.svg'}
          alt={auction.animal_name}
          className="w-full h-48 object-cover"
        />
        
        {/* Status Badge */}
        <Badge className={`absolute top-2 left-2 ${getStatusColor(auction.status)} text-white`}>
          {getStatusText(auction.status)}
        </Badge>

        {/* Watch Button */}
        <Button
          variant="ghost"
          size="sm"
          className={`absolute top-2 right-2 rounded-full p-2 ${
            isWatching 
              ? 'bg-red-500 text-white hover:bg-red-600' 
              : 'bg-white/80 text-gray-600 hover:bg-white'
          }`}
          onClick={() => requireAuth(() => onToggleWatch(auction.id), "watch this auction")}
        >
          <Heart className={`h-4 w-4 ${isWatching ? 'fill-current' : ''}`} />
        </Button>

        {/* Time Remaining Overlay */}
        {(isLive || isUpcoming) && (
          <div className="absolute bottom-2 left-2 bg-black/70 text-white px-2 py-1 rounded text-xs flex items-center">
            <Clock className="h-3 w-3 mr-1" />
            {auction.time_remaining}
          </div>
        )}

        {/* Trending Badge */}
        {auction.bid_count > 10 && isLive && (
          <Badge className="absolute bottom-2 right-2 bg-orange-500">
            <TrendingUp className="h-3 w-3 mr-1" />
            Hot
          </Badge>
        )}
      </div>

      <CardHeader className="p-4 pb-2">
        <div className="space-y-2">
          <h3 className="font-semibold text-lg line-clamp-1">{auction.title}</h3>
          <p className="text-sm text-gray-600">
            {auction.animal_name} • {auction.animal_breed}
          </p>
          
          {/* Breeder Info */}
          <div className="flex items-center space-x-2">
            <Avatar className="h-6 w-6">
              <AvatarImage src={auction.breeder_avatar} />
              <AvatarFallback className="text-xs">
                {auction.breeder_name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm text-gray-600">{auction.breeder_name}</span>
          </div>

          <div className="flex items-center text-sm text-gray-500">
            <MapPin className="h-4 w-4 mr-1" />
            {auction.location}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 pt-2">
        <div className="space-y-3">
          {/* Current Bid */}
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-600">Current Bid</p>
              <p className="text-xl font-bold text-bidbreed-purple">
                ${auction.current_bid.toLocaleString()}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Starting</p>
              <p className="text-sm font-medium">
                ${auction.starting_bid.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex justify-between text-sm text-gray-500">
            <div className="flex items-center">
              <Users className="h-4 w-4 mr-1" />
              {auction.bid_count} bids
            </div>
            <div className="flex items-center">
              <Eye className="h-4 w-4 mr-1" />
              {auction.views} views
            </div>
            <div className="flex items-center">
              <Heart className="h-4 w-4 mr-1" />
              {auction.watchers} watching
            </div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex gap-2">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => requireAuth(() => onViewDetails(auction.id), "view auction details")}
        >
          View Details
        </Button>
        {isLive && (
          <Button
            className="flex-1 bg-bidbreed-purple hover:bg-bidbreed-deep-purple"
            onClick={() => requireAuth(() => onPlaceBid(auction.id), "place a bid")}
          >
            <DollarSign className="h-4 w-4 mr-1" />
            Bid Now
          </Button>
        )}
        {isUpcoming && (
          <Button
            variant="secondary"
            className="flex-1"
            disabled
          >
            <Clock className="h-4 w-4 mr-1" />
            Upcoming
          </Button>
        )}
        {hasEnded && (
          <Button
            variant="secondary"
            className="flex-1"
            disabled
          >
            <Award className="h-4 w-4 mr-1" />
            Ended
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default EnhancedAuctionCard;
