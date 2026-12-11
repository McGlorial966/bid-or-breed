
import React, { useState, useMemo, useEffect } from 'react';
import ResponsiveLayout from '../components/ResponsiveLayout';
import GlassNavbar from '../components/GlassNavbar';
import AnimalFilters from '../components/AnimalFilters';
import EnhancedAnimalCard from '../components/EnhancedAnimalCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Grid, List, SlidersHorizontal } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

const Animals = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeTab, setActiveTab] = useState('all');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [animals, setAnimals] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('search') || '');
  const [selectedSpecies, setSelectedSpecies] = useState('all');
  const [selectedBreed, setSelectedBreed] = useState('all');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });

  // Fetch animals from Supabase
  useEffect(() => {
    fetchAnimals();
  }, []);

  // Fetch user favorites
  useEffect(() => {
    if (user) {
      fetchFavorites();
    }
  }, [user]);

  const fetchAnimals = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('animals')
        .select(`
          *,
          profiles:breeder_id (
            full_name,
            city,
            state
          )
        `)
        .eq('status', 'available')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Transform data to match expected format
      const transformedAnimals = data?.map(animal => ({
        ...animal,
        images: (animal.images && animal.images.length > 0) ? animal.images : ['/placeholder.svg'],
        location: animal.profiles?.city && animal.profiles?.state
          ? `${animal.profiles.city}, ${animal.profiles.state}`
          : 'Location not specified',
        breeder_name: animal.profiles?.full_name || 'Unknown Breeder'
      })) || [];

      setAnimals(transformedAnimals);
    } catch (error) {
      console.error('Error fetching animals:', error);
      toast.error('Failed to load animals');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchFavorites = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_favorites')
        .select('animal_id')
        .eq('user_id', user.id);

      if (error) throw error;

      setFavorites(data?.map(fav => fav.animal_id) || []);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    }
  };

  const handleSearch = (query: string) => {
    setSearchTerm(query);
  };

  const toggleFavorite = async (animalId: string) => {
    if (!user) {
      toast.error('Please sign in to save favorites');
      return;
    }

    const isFavorited = favorites.includes(animalId);

    try {
      if (isFavorited) {
        // Remove from favorites
        const { error } = await supabase
          .from('user_favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('animal_id', animalId);

        if (error) throw error;

        setFavorites(prev => prev.filter(id => id !== animalId));
        toast.success('Removed from favorites');
      } else {
        // Add to favorites
        const { error } = await supabase
          .from('user_favorites')
          .insert({
            user_id: user.id,
            animal_id: animalId
          });

        if (error) throw error;

        setFavorites(prev => [...prev, animalId]);
        toast.success('Added to favorites');
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      toast.error('Failed to update favorites');
    }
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
    let filtered = animals;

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
  }, [animals, activeTab, favorites, searchTerm, selectedSpecies, selectedBreed, priceRange]);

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
            {/* Loading State */}
            {isLoading ? (
              <div className="text-center py-12">
                <p className="text-gray-500">Loading animals...</p>
              </div>
            ) : (
              <>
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
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </ResponsiveLayout>
  );
};

export default Animals;
