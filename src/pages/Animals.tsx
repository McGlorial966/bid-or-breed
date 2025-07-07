
import React, { useState, useMemo } from 'react';
import ResponsiveLayout from '../components/ResponsiveLayout';
import GlassNavbar from '../components/GlassNavbar';
import AnimalFilters from '../components/AnimalFilters';
import EnhancedAnimalCard from '../components/EnhancedAnimalCard';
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
const mockAnimals = [
  {
    id: '1',
    name: 'Bella',
    species: 'dog',
    breed: 'Golden Retriever',
    age_months: 24,
    price: 1500,
    images: ['/placeholder.svg'],
    gender: 'Female',
    location: 'Austin, TX',
    breeder_name: 'Golden Hearts Kennel',
    health_status: 'excellent',
    views_count: 156,
    created_at: '2025-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'Max',
    species: 'dog',
    breed: 'Labrador',
    age_months: 18,
    price: 1200,
    images: ['/placeholder.svg'],
    gender: 'Male',
    location: 'Dallas, TX',
    breeder_name: 'Lab Love Breeders',
    health_status: 'good',
    views_count: 89,
    created_at: '2025-01-02T00:00:00Z'
  },
  {
    id: '3',
    name: 'Luna',
    species: 'cat',
    breed: 'Persian',
    age_months: 12,
    price: 800,
    images: ['/placeholder.svg'],
    gender: 'Female',
    location: 'Houston, TX',
    breeder_name: 'Persian Paradise',
    health_status: 'excellent',
    views_count: 234,
    created_at: '2025-01-05T00:00:00Z'
  }
];

const Animals = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeTab, setActiveTab] = useState('all');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecies, setSelectedSpecies] = useState('all');
  const [selectedBreed, setSelectedBreed] = useState('all');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });

  const handleSearch = (query: string) => {
    setSearchTerm(query);
  };

  const toggleFavorite = (animalId: string) => {
    setFavorites(prev => 
      prev.includes(animalId) 
        ? prev.filter(id => id !== animalId)
        : [...prev, animalId]
    );
  };

  const getActiveFilters = () => {
    const filters = [];
    if (selectedSpecies !== 'all') filters.push(selectedSpecies);
    if (selectedBreed !== 'all') filters.push(selectedBreed);
    if (priceRange.min) filters.push(`Min: $${priceRange.min}`);
    if (priceRange.max) filters.push(`Max: $${priceRange.max}`);
    return filters;
  };

  const clearFilter = (filter: string) => {
    if (filter === selectedSpecies) setSelectedSpecies('all');
    if (filter === selectedBreed) setSelectedBreed('all');
    if (filter.startsWith('Min:')) setPriceRange(prev => ({ ...prev, min: '' }));
    if (filter.startsWith('Max:')) setPriceRange(prev => ({ ...prev, max: '' }));
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setSelectedSpecies('all');
    setSelectedBreed('all');
    setPriceRange({ min: '', max: '' });
  };

  const filteredAnimals = useMemo(() => {
    let filtered = mockAnimals;

    // Filter by tab
    if (activeTab === 'favorites') {
      filtered = filtered.filter(animal => favorites.includes(animal.id));
    } else if (activeTab !== 'all') {
      filtered = filtered.filter(animal => animal.species === activeTab);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(animal =>
        animal.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        animal.breed.toLowerCase().includes(searchTerm.toLowerCase()) ||
        animal.species.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by species
    if (selectedSpecies !== 'all') {
      filtered = filtered.filter(animal => animal.species === selectedSpecies);
    }

    // Filter by breed
    if (selectedBreed !== 'all') {
      filtered = filtered.filter(animal => 
        animal.breed.toLowerCase().includes(selectedBreed.toLowerCase())
      );
    }

    // Filter by price range
    if (priceRange.min) {
      filtered = filtered.filter(animal => 
        animal.price >= parseInt(priceRange.min)
      );
    }
    if (priceRange.max) {
      filtered = filtered.filter(animal => 
        animal.price <= parseInt(priceRange.max)
      );
    }

    return filtered;
  }, [mockAnimals, activeTab, favorites, searchTerm, selectedSpecies, selectedBreed, priceRange]);

  return (
    <ResponsiveLayout>
      <div className="hidden md:block mb-6">
        <GlassNavbar onSearch={handleSearch} />
      </div>
      
      <div className="px-4 py-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Animals</h1>
            <p className="text-gray-600">Find your perfect companion</p>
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
                  <SheetTitle>Filters</SheetTitle>
                  <SheetDescription>
                    Filter animals by your preferences
                  </SheetDescription>
                </SheetHeader>
                <div className="mt-4">
                  <AnimalFilters
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    selectedSpecies={selectedSpecies}
                    onSpeciesChange={setSelectedSpecies}
                    selectedBreed={selectedBreed}
                    onBreedChange={setSelectedBreed}
                    priceRange={priceRange}
                    onPriceRangeChange={setPriceRange}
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
            <TabsTrigger value="dog">Dogs</TabsTrigger>
            <TabsTrigger value="cat">Cats</TabsTrigger>
            <TabsTrigger value="bird">Birds</TabsTrigger>
            <TabsTrigger value="favorites">❤️</TabsTrigger>
          </TabsList>

          {/* Desktop Filters */}
          <div className="hidden md:block mt-6">
            <AnimalFilters
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              selectedSpecies={selectedSpecies}
              onSpeciesChange={setSelectedSpecies}
              selectedBreed={selectedBreed}
              onBreedChange={setSelectedBreed}
              priceRange={priceRange}
              onPriceRangeChange={setPriceRange}
              activeFilters={getActiveFilters()}
              onClearFilter={clearFilter}
              onClearAll={clearAllFilters}
            />
          </div>

          <TabsContent value={activeTab} className="mt-6">
            {/* Results Count */}
            <div className="mb-4">
              <p className="text-sm text-gray-600">
                {filteredAnimals.length} animals found
              </p>
            </div>

            {/* Animals Grid/List */}
            <div className={
              viewMode === 'grid' 
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
                : 'space-y-4'
            }>
              {filteredAnimals.map((animal) => (
                <EnhancedAnimalCard
                  key={animal.id}
                  animal={animal}
                  onViewDetails={(id) => navigate(`/animals/${id}`)}
                  onToggleFavorite={toggleFavorite}
                  isFavorite={favorites.includes(animal.id)}
                />
              ))}
            </div>

            {/* Empty State */}
            {filteredAnimals.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500 mb-4">No animals found matching your criteria</p>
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

export default Animals;
