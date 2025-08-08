
import React from 'react';
import { Button } from '@/components/ui/button';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { useNavigate } from 'react-router-dom';

const Hero = () => {
  const { requireAuth } = useAuthGuard();
  const navigate = useNavigate();

  const handleExploreAuctions = () => {
    requireAuth(() => navigate('/auctions'), "explore auctions");
  };

  const handleJoinCommunity = () => {
    requireAuth(() => navigate('/community'), "join the community");
  };

  return (
    <div className="relative bg-bidbreed-light-gray overflow-hidden">
      <div className="bg-[url('https://images.unsplash.com/photo-1485833077593-4278bba3f11f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center h-[400px] relative">
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="container mx-auto px-4 h-full flex items-center relative z-10">
          <div className="max-w-sm mx-auto text-center">
            <h1 className="text-3xl font-bold text-white mb-4">
              The Premier Marketplace for Breeders
            </h1>
            <p className="text-white/90 mb-6 text-sm">
              Discover top-quality livestock and canines with our comprehensive platform.
            </p>
            <div className="flex flex-col gap-3">
              <Button 
                onClick={handleExploreAuctions}
                className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple text-white"
              >
                Explore Auctions
              </Button>
              <Button 
                onClick={handleJoinCommunity}
                variant="outline" 
                className="bg-white hover:bg-gray-100 text-bidbreed-dark-text border-2 border-bidbreed-purple"
              >
                Join Community
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
