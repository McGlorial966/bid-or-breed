
import React, { useState, useMemo } from 'react';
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

// Mock data - In real app, this would come from Supabase
const mockAuctions = [
  {
    id: '1',
    title: 'Premium Golden Retriever Puppy',
    animal_name: 'Sunny',
    animal_breed: 'Golden Retriever',
    current_bid: 1850,
    starting_bid: 1200,
    bid_count: 15,
    time_remaining: '2h 45m',
    status: 'live' as const,
    image: '/placeholder.svg',
    breeder_name: 'Golden Hearts Kennel',
    location: 'Austin, TX',
    views: 234,
    watchers: 18,
    created_at: '2025-01-06T10:00:00Z'
  },
  {
    id: '2',
    title: 'Champion Bloodline Labrador',
    animal_name: 'Thunder',
    animal_breed: 'Labrador Retriever',
    current_bid: 2100,
    starting_bid: 1500,
    bid_count: 23,
    time_remaining: '5h 20m',
    status: 'live' as const,
    image: '/placeholder.svg',
    breeder_name: 'Thunder Bay Labs',
    location: 'Dallas, TX',
    views: 456,
    watchers: 32,
    created_at: '2025-01-05T14:00:00Z'
  },
  {
    id: '3',
    title: 'Rare Persian Kitten',
    animal_name: 'Princess',
    animal_breed: 'Persian Cat',
    current_bid: 950,
    starting_bid: 600,
    bid_count: 8,
    time_remaining: '1 day 3h',
    status: 'upcoming' as const,
    image: '/placeholder.svg',
    breeder_name: 'Persian Paradise',
    location: 'Houston, TX',
    views: 123,
    watchers: 25,
    created_at: '2025-01-04T08:00:00Z'
  }
];

const Auctions = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeTab, setActiveTab] = useState('all');
  const [watchList, setWatchList] = useState<string[]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [status, setStatus] = useState('all');
  const [bidRange, setBidRange] = useState<[number, number]>([0, 5000]);
  const [timeFilter, setTimeFilter] = useState('all');

  const handleSearch = (query: string) => {
    setSearchTerm(query);
  };

  const toggleWatch = (auctionId: string) => {
    setWatchList(prev => 
      prev.includes(auctionId) 
        ? prev.filter(id => id !== auctionId)
        : [...prev, auctionId]
    );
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

  const filteredAuctions = useMemo(() => {
    let filtered = mockAuctions;

    // Filter by tab
    if (activeTab === 'watching') {
      filtered = filtered.filter(auction => watchList.includes(auction.id));
    } else if (activeTab !== 'all') {
      filtered = filtered.filter(auction => auction.status === activeTab);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(auction =>
        auction.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        auction.animal_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        auction.animal_breed.toLowerCase().includes(searchTerm.toLowerCase()) ||
        auction.breeder_name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (status !== 'all') {
      filtered = filtered.filter(auction => auction.status === status);
    }

    // Filter by bid range
    filtered = filtered.filter(auction => 
      auction.current_bid >= bidRange[0] && auction.current_bid <= bidRange[1]
    );

    // Filter by time
    if (timeFilter === 'ending-soon') {
      filtered = filtered.filter(auction => 
        auction.status === 'live' && 
        auction.time_remaining.includes('h') && 
        !auction.time_remaining.includes('day')
      );
    }

    return filtered;
  }, [mockAuctions, activeTab, watchList, searchTerm, status, bidRange, timeFilter]);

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
                {filteredAuctions.length} auctions found
              </p>
            </div>

            {/* Auctions Grid/List */}
            <div className={
              viewMode === 'grid' 
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
                : 'space-y-4'
            }>
              {filteredAuctions.map((auction) => (
                <EnhancedAuctionCard
                  key={auction.id}
                  auction={auction}
                  onViewDetails={(id) => navigate(`/auctions/${id}`)}
                  onPlaceBid={(id) => navigate(`/auctions/${id}?tab=auction`)}
                  onToggleWatch={toggleWatch}
                  isWatching={watchList.includes(auction.id)}
                />
              ))}
            </div>

            {/* Empty State */}
            {filteredAuctions.length === 0 && (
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
