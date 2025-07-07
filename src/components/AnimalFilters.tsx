
import React from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, X } from 'lucide-react';

interface AnimalFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedSpecies: string;
  onSpeciesChange: (value: string) => void;
  selectedBreed: string;
  onBreedChange: (value: string) => void;
  priceRange: { min: string; max: string };
  onPriceRangeChange: (range: { min: string; max: string }) => void;
  activeFilters: string[];
  onClearFilter: (filter: string) => void;
  onClearAll: () => void;
}

const AnimalFilters: React.FC<AnimalFiltersProps> = ({
  searchTerm,
  onSearchChange,
  selectedSpecies,
  onSpeciesChange,
  selectedBreed,
  onBreedChange,
  priceRange,
  onPriceRangeChange,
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
          placeholder="Search animals..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Filter Row */}
      <div className="grid grid-cols-2 gap-3">
        <Select value={selectedSpecies} onValueChange={onSpeciesChange}>
          <SelectTrigger>
            <SelectValue placeholder="Species" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Species</SelectItem>
            <SelectItem value="dog">Dogs</SelectItem>
            <SelectItem value="cat">Cats</SelectItem>
            <SelectItem value="bird">Birds</SelectItem>
            <SelectItem value="rabbit">Rabbits</SelectItem>
            <SelectItem value="fish">Fish</SelectItem>
          </SelectContent>
        </Select>

        <Select value={selectedBreed} onValueChange={onBreedChange}>
          <SelectTrigger>
            <SelectValue placeholder="Breed" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Breeds</SelectItem>
            <SelectItem value="golden-retriever">Golden Retriever</SelectItem>
            <SelectItem value="labrador">Labrador</SelectItem>
            <SelectItem value="persian">Persian</SelectItem>
            <SelectItem value="siamese">Siamese</SelectItem>
            <SelectItem value="cockatiel">Cockatiel</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Price Range */}
      <div className="grid grid-cols-2 gap-3">
        <Input
          placeholder="Min Price"
          type="number"
          value={priceRange.min}
          onChange={(e) => onPriceRangeChange({ ...priceRange, min: e.target.value })}
        />
        <Input
          placeholder="Max Price"
          type="number"
          value={priceRange.max}
          onChange={(e) => onPriceRangeChange({ ...priceRange, max: e.target.value })}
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

export default AnimalFilters;
