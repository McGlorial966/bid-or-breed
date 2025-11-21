
import React, { useState } from 'react';
import ResponsiveLayout from '../components/ResponsiveLayout';
import GlassNavbar from '../components/GlassNavbar';
import AuctionFilters from '../components/AuctionFilters';
import EnhancedAuctionCard from '../components/EnhancedAuctionCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Grid, List, SlidersHorizontal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuctions, useToggleWatch } from '@/hooks/useAuctions';

const Auctions = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeTab, setActiveTab] = useState('all');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [status, setStatus] = useState('all');
  const [bidRange, setBidRange] = useState<[number, number]>([0, 5000]);
  const [timeFilter, setTimeFilter] = useState('all');

  // Fetch auctions with filters
  const { data: auctions = [], isLoading } = useAuctions({
    status: activeTab !== 'all' && activeTab !== 'watching' ? activeTab : status,
    searchTerm,
    bidRange,
    timeFilter,
    watchedOnly: activeTab === 'watching',
  });

  const { toggleWatch } = useToggleWatch();

  const handleSearch = (query: string) => {
    setSearchTerm(query);
  };

  const handleToggleWatch = async (auctionId: string, isWatching: boolean) => {
    await toggleWatch(auctionId, isWatching);
  };

  const getActiveFilters = () => {
    const filters = [];
    if (status !== 'all') filters.push(status);
    if (timeFilter !== 'all') filters.push(timeFilter);
    if (bidRange[0] > 0) filters.push(`Min: $${bidRange[0]}`);
    if (bidRange[1] < 5000) filters.push(`Max: $${bidRange[1]}`);
    return filters;
  };

  const clearFilter = (filter: string) => {
    if (filter === status) setStatus('all');
    if (filter === timeFilter) setTimeFilter('all');
    if (filter.startsWith('Min:')) setBidRange(prev => [0, prev[1]]);
    if (filter.startsWith('Max:')) setBidRange(prev => [prev[0], 5000]);
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setStatus('all');
    setTimeFilter('all');
    setBidRange([0, 5000]);
  };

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

  return (
    <ResponsiveLayout>
      <div className="hidden md:block mb-6">
        <GlassNavbar onSearch={handleSearch} />
      </div>
      
      <div className="px-4 py-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Live Auctions</h1>
            <p className="text-gray-600">Bid on premium animals</p>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Filter Toggle for Mobile */}
            <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="md:hidden">
                  <SlidersHorizontal className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="h-[80vh]">
                <SheetHeader>
                  <SheetTitle>Auction Filters</SheetTitle>
                  <SheetDescription>
                    Filter auctions by your preferences
                  </SheetDescription>
                </SheetHeader>
                <div className="mt-4">
                  <AuctionFilters
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    status={status}
                    onStatusChange={setStatus}
                    bidRange={bidRange}
                    onBidRangeChange={setBidRange}
                    timeFilter={timeFilter}
                    onTimeFilterChange={setTimeFilter}
                    activeFilters={getActiveFilters()}
                    onClearFilter={clearFilter}
                    onClearAll={clearAllFilters}
                  />
                </div>
              </SheetContent>
            </Sheet>

            {/* View Mode Toggle */}
            <div className="flex border rounded-lg p-1">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="px-3"
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="px-3"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 max-w-md mx-auto">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="live">Live</TabsTrigger>
            <TabsTrigger value="upcoming">Soon</TabsTrigger>
            <TabsTrigger value="ended">Ended</TabsTrigger>
            <TabsTrigger value="watching">👁️</TabsTrigger>
          </TabsList>

          {/* Desktop Filters */}
          <div className="hidden md:block mt-6">
            <AuctionFilters
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              status={status}
              onStatusChange={setStatus}
              bidRange={bidRange}
              onBidRangeChange={setBidRange}
              timeFilter={timeFilter}
              onTimeFilterChange={setTimeFilter}
              activeFilters={getActiveFilters()}
              onClearFilter={clearFilter}
              onClearAll={clearAllFilters}
            />
          </div>

          <TabsContent value={activeTab} className="mt-6">
            {/* Results Count */}
            <div className="mb-4">
              <p className="text-sm text-gray-600">
                {isLoading ? 'Loading...' : `${auctions.length} auctions found`}
              </p>
            </div>

            {/* Auctions Grid/List */}
            <div className={
              viewMode === 'grid' 
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
                : 'space-y-4'
            }>
              {auctions.map((auction) => (
                <EnhancedAuctionCard
                  key={auction.id}
                  auction={{
                    ...auction,
                    title: `${auction.animal.name} - ${auction.animal.breed}`,
                    animal_name: auction.animal.name,
                    animal_breed: auction.animal.breed,
                    time_remaining: calculateTimeRemaining(auction.end_time),
                    breeder_name: auction.seller.full_name,
                    breeder_avatar: auction.seller.profile_image_url,
                    location: 'Location',
                    views: 0,
                    watchers: 0,
                    image: '/placeholder.svg',
                    created_at: auction.start_time,
                    starting_bid: auction.starting_price,
                    status: auction.status === 'scheduled' ? 'upcoming' : auction.status,
                  } as any}
                  onViewDetails={(id) => navigate(`/auctions/${id}`)}
                  onPlaceBid={(id) => navigate(`/auctions/${id}?tab=auction`)}
                  onToggleWatch={(id) => handleToggleWatch(id, auction.is_watching)}
                  isWatching={auction.is_watching}
                />
              ))}
            </div>

            {/* Empty State */}
            {!isLoading && auctions.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500 mb-4">No auctions found matching your criteria</p>
                <Button onClick={clearAllFilters} variant="outline">
                  Clear Filters
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </ResponsiveLayout>
  );
};

export default Auctions;
