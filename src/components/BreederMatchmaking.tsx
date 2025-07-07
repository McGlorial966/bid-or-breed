
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Heart, X, MapPin, Star, Shield, Filter } from 'lucide-react';

interface Breeder {
  id: string;
  name: string;
  image: string;
  location: string;
  specialty: string;
  rating: number;
  verified: boolean;
  distance: number;
  ethicsRating: number;
  price: string;
  description: string;
}

const BreederMatchmaking = () => {
  const [currentBreederIndex, setCurrentBreederIndex] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    maxDistance: [50],
    breed: '',
    minRating: [4],
    priceRange: [1000, 5000],
    verifiedOnly: false
  });

  const sampleBreeders: Breeder[] = [
    {
      id: '1',
      name: 'Golden Paws Breeding',
      image: 'https://images.unsplash.com/photo-1582562124811-c09040d0a901',
      location: 'Austin, TX',
      specialty: 'Golden Retrievers',
      rating: 4.9,
      verified: true,
      distance: 15,
      ethicsRating: 5,
      price: '$2,000 - $3,500',
      description: 'Family-owned breeding program with 20+ years of experience. All our dogs are health tested and come with health guarantees.'
    },
    {
      id: '2',
      name: 'Heritage German Shepherds',
      image: 'https://images.unsplash.com/photo-1582562124811-c09040d0a901',
      location: 'Dallas, TX',
      specialty: 'German Shepherds',
      rating: 4.8,
      verified: true,
      distance: 25,
      ethicsRating: 5,
      price: '$2,500 - $4,000',
      description: 'Specialized in working line German Shepherds with excellent temperament and health clearances.'
    }
  ];

  const currentBreeder = sampleBreeders[currentBreederIndex];

  const handleSwipe = (liked: boolean) => {
    if (liked) {
      console.log('Liked breeder:', currentBreeder.name);
    }
    setCurrentBreederIndex((prev) => (prev + 1) % sampleBreeders.length);
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      {/* Filter Toggle */}
      <div className="mb-6 flex justify-between items-center">
        <h2 className="text-2xl font-bold text-bidbreed-dark-text">Find Your Perfect Breeder</h2>
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2"
        >
          <Filter size={16} />
          Filters
        </Button>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Search Filters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Breed Specialty</label>
              <Select value={filters.breed} onValueChange={(value) => setFilters({...filters, breed: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select breed" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="golden-retriever">Golden Retriever</SelectItem>
                  <SelectItem value="german-shepherd">German Shepherd</SelectItem>
                  <SelectItem value="labrador">Labrador</SelectItem>
                  <SelectItem value="bulldog">Bulldog</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Maximum Distance: {filters.maxDistance[0]} miles
              </label>
              <Slider
                value={filters.maxDistance}
                onValueChange={(value) => setFilters({...filters, maxDistance: value})}
                max={100}
                min={5}
                step={5}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Minimum Rating: {filters.minRating[0]} stars
              </label>
              <Slider
                value={filters.minRating}
                onValueChange={(value) => setFilters({...filters, minRating: value})}
                max={5}
                min={1}
                step={0.1}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Price Range: ${filters.priceRange[0]} - ${filters.priceRange[1]}
              </label>
              <Slider
                value={filters.priceRange}
                onValueChange={(value) => setFilters({...filters, priceRange: value})}
                max={10000}
                min={500}
                step={100}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Breeder Card */}
      <Card className="relative overflow-hidden">
        <div className="relative">
          <img 
            src={currentBreeder.image} 
            alt={currentBreeder.name}
            className="w-full h-64 object-cover"
          />
          <div className="absolute top-4 right-4 flex gap-2">
            {currentBreeder.verified && (
              <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
                <Shield size={12} />
                Verified
              </Badge>
            )}
          </div>
        </div>
        
        <CardContent className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-2xl font-bold text-bidbreed-dark-text">{currentBreeder.name}</h3>
              <div className="flex items-center text-gray-600 mt-1">
                <MapPin size={16} className="mr-1" />
                <span>{currentBreeder.location} • {currentBreeder.distance} miles</span>
              </div>
            </div>
            <div className="flex items-center space-x-1">
              <Star size={16} className="text-bidbreed-soft-orange fill-current" />
              <span className="font-semibold">{currentBreeder.rating}</span>
            </div>
          </div>
          
          <Badge variant="outline" className="text-bidbreed-purple border-bidbreed-purple mb-4">
            {currentBreeder.specialty}
          </Badge>
          
          <p className="text-gray-600 mb-4">{currentBreeder.description}</p>
          
          <div className="flex justify-between items-center mb-6">
            <div>
              <span className="text-sm text-gray-600">Price Range:</span>
              <div className="font-semibold text-bidbreed-purple">{currentBreeder.price}</div>
            </div>
            <div className="text-center">
              <span className="text-sm text-gray-600">Ethics Rating:</span>
              <div className="flex items-center justify-center">
                {[...Array(currentBreeder.ethicsRating)].map((_, i) => (
                  <Star key={i} size={16} className="text-green-500 fill-current" />
                ))}
              </div>
            </div>
          </div>
          
          {/* Swipe Actions */}
          <div className="flex justify-center gap-6">
            <Button
              variant="outline"
              size="lg"
              onClick={() => handleSwipe(false)}
              className="w-16 h-16 rounded-full border-red-200 hover:bg-red-50"
            >
              <X size={24} className="text-red-500" />
            </Button>
            <Button
              size="lg"
              onClick={() => handleSwipe(true)}
              className="w-16 h-16 rounded-full bg-bidbreed-purple hover:bg-bidbreed-deep-purple"
            >
              <Heart size={24} className="text-white" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BreederMatchmaking;
