
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Users } from 'lucide-react';

interface AuctionCardProps {
  id: string;
  title: string;
  image: string;
  currentBid: string;
  bidCount: number;
  timeRemaining: string;
  isLive: boolean;
  animalType: string;
}

const AuctionCard = ({
  id,
  title,
  image,
  currentBid,
  bidCount,
  timeRemaining,
  isLive,
  animalType
}: AuctionCardProps) => {
  return (
    <div className="bg-white rounded-lg overflow-hidden shadow-md">
      <div className="relative">
        <img 
          src={image} 
          alt={title}
          className="w-full h-48 object-cover"
        />
        <div className="absolute top-3 left-3 right-3 flex justify-between">
          <Badge className="bg-bidbreed-light-gray text-bidbreed-dark-text text-xs">
            {animalType}
          </Badge>
          <Badge className={`text-xs ${isLive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
            {isLive ? 'Live Now' : 'Upcoming'}
          </Badge>
        </div>
      </div>
      
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-3 text-bidbreed-dark-text line-clamp-2">{title}</h3>
        
        <div className="flex justify-between items-center mb-4">
          <div>
            <p className="text-xs text-gray-500 mb-1">Current Bid</p>
            <p className="text-xl font-bold text-bidbreed-dark-text">{currentBid}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center justify-end gap-1 text-gray-500 mb-1">
              <Users size={14} />
              <span className="text-xs">{bidCount}</span>
            </div>
            <div className="flex items-center justify-end gap-1 text-bidbreed-soft-orange">
              <Clock size={14} />
              <span className="text-xs font-medium">{timeRemaining}</span>
            </div>
          </div>
        </div>
        
        <Link to={`/auctions/${id}`} className="block">
          <Button 
            className={`w-full h-12 text-base font-medium ${
              isLive 
                ? 'bg-bidbreed-soft-orange text-bidbreed-dark-text hover:bg-amber-300' 
                : 'bg-bidbreed-purple hover:bg-bidbreed-deep-purple text-white'
            }`}
          >
            {isLive ? 'Bid Now' : 'View Details'}
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default AuctionCard;
