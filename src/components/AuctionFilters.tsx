
import React from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Search, X, Clock, DollarSign } from 'lucide-react';

interface AuctionFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  bidRange: [number, number];
  onBidRangeChange: (range: [number, number]) => void;
  timeFilter: string;
  onTimeFilterChange: (value: string) => void;
  activeFilters: string[];
  onClearFilter: (filter: string) => void;
  onClearAll: () => void;
}

const AuctionFilters: React.FC<AuctionFiltersProps> = ({
  searchTerm,
  onSearchChange,
  status,
  onStatusChange,
  bidRange,
  onBidRangeChange,
  timeFilter,
  onTimeFilterChange,
  activeFilters,
  onClearFilter,
  onClearAll
}) => {
  return (
    <div className="space-y-4 p-4 bg-white rounded-lg shadow-sm border">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="Search auctions..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Status and Time Filters */}
      <div className="grid grid-cols-2 gap-3">
        <Select value={status} onValueChange={onStatusChange}>
          <SelectTrigger>
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="live">Live Now</SelectItem>
            <SelectItem value="upcoming">Upcoming</SelectItem>
            <SelectItem value="ended">Ended</SelectItem>
          </SelectContent>
        </Select>

        <Select value={timeFilter} onValueChange={onTimeFilterChange}>
          <SelectTrigger>
            <SelectValue placeholder="Time" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Time</SelectItem>
            <SelectItem value="ending-soon">Ending Soon</SelectItem>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="this-week">This Week</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Bid Range Slider */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium flex items-center">
            <DollarSign className="h-4 w-4 mr-1" />
            Bid Range
          </span>
          <span className="text-sm text-gray-500">
            ${bidRange[0]} - ${bidRange[1]}
          </span>
        </div>
        <Slider
          value={bidRange}
          onValueChange={(value) => onBidRangeChange([value[0], value[1]])}
          max={5000}
          min={0}
          step={100}
          className="w-full"
        />
      </div>

      {/* Active Filters */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          {activeFilters.map((filter) => (
            <Badge
              key={filter}
              variant="secondary"
              className="flex items-center gap-1"
            >
              {filter}
              <X
                className="h-3 w-3 cursor-pointer hover:text-red-500"
                onClick={() => onClearFilter(filter)}
              />
            </Badge>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            className="text-red-500 hover:text-red-700"
          >
            Clear All
          </Button>
        </div>
      )}
    </div>
  );
};

export default AuctionFilters;
