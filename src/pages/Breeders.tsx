
import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BreederCard from '@/components/BreederCard';
import BreederMatchmaking from '@/components/BreederMatchmaking';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter, MapPin, Star } from 'lucide-react';

const Breeders = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('');

  // Sample breeder data
  const breeders = [
    {
      id: '1',
      name: 'Golden Paws Breeding',
      location: 'Austin, TX',
      specialty: 'Golden Retrievers',
      rating: 4.9,
      reviewCount: 127,
      verified: true,
      image: 'https://images.unsplash.com/photo-1582562124811-c09040d0a901',
      description: 'Family-owned breeding program with 20+ years of experience. All our dogs are health tested and come with health guarantees.',
      certifications: ['AKC Breeder of Merit', 'Health Testing Certified', 'Facility Inspected'],
      activeListings: 8
    },
    {
      id: '2',
      name: 'Heritage German Shepherds',
      location: 'Dallas, TX',
      specialty: 'German Shepherds',
      rating: 4.8,
      reviewCount: 94,
      verified: true,
      image: 'https://images.unsplash.com/photo-1582562124811-c09040d0a901',
      description: 'Specialized in working line German Shepherds with excellent temperament and health clearances.',
      certifications: ['AKC Breeder', 'Schutzhund Certified', 'Health Tested'],
      activeListings: 5
    },
    {
      id: '3',
      name: 'Precious Paws Labrador',
      location: 'Houston, TX',
      specialty: 'Labrador Retrievers',
      rating: 4.7,
      reviewCount: 156,
      verified: true,
      image: 'https://images.unsplash.com/photo-1582562124811-c09040d0a901',
      description: 'Breeding championship bloodline Labradors with focus on temperament and health.',
      certifications: ['AKC Breeder', 'PennHIP Certified', 'OFA Certified'],
      activeListings: 12
    },
    {
      id: '4',
      name: 'Royal Bulldogs',
      location: 'San Antonio, TX',
      specialty: 'French Bulldogs',
      rating: 4.6,
      reviewCount: 78,
      verified: false,
      image: 'https://images.unsplash.com/photo-1582562124811-c09040d0a901',
      description: 'Boutique breeding program focusing on healthy, well-socialized French Bulldogs.',
      certifications: ['Health Tested', 'Facility Inspected'],
      activeListings: 3
    }
  ];

  const filteredBreeders = breeders.filter(breeder => {
    const matchesSearch = breeder.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         breeder.specialty.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLocation = !locationFilter || breeder.location.includes(locationFilter);
    const matchesSpecialty = !specialtyFilter || breeder.specialty.includes(specialtyFilter);
    
    return matchesSearch && matchesLocation && matchesSpecialty;
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-bidbreed-dark-text mb-2">Find Verified Breeders</h1>
            <p className="text-gray-600">Connect with trusted, verified breeders in your area</p>
          </div>

          <Tabs defaultValue="browse" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 max-w-md">
              <TabsTrigger value="browse">Browse All</TabsTrigger>
              <TabsTrigger value="matchmaking">Smart Match</TabsTrigger>
            </TabsList>

            <TabsContent value="browse" className="space-y-6">
              {/* Search and Filters */}
              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search breeders or breeds..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Select value={locationFilter} onValueChange={setLocationFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="Location" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Locations</SelectItem>
                        <SelectItem value="Austin">Austin, TX</SelectItem>
                        <SelectItem value="Dallas">Dallas, TX</SelectItem>
                        <SelectItem value="Houston">Houston, TX</SelectItem>
                        <SelectItem value="San Antonio">San Antonio, TX</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Select value={specialtyFilter} onValueChange={setSpecialtyFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="Breed" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Breeds</SelectItem>
                        <SelectItem value="Golden Retriever">Golden Retriever</SelectItem>
                        <SelectItem value="German Shepherd">German Shepherd</SelectItem>
                        <SelectItem value="Labrador">Labrador Retriever</SelectItem>
                        <SelectItem value="French Bulldog">French Bulldog</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Results */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredBreeders.map(breeder => (
                  <BreederCard key={breeder.id} {...breeder} />
                ))}
              </div>

              {filteredBreeders.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <Search size={48} className="mx-auto" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">No breeders found</h3>
                  <p className="text-gray-500">Try adjusting your search criteria or browse all breeders</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="matchmaking">
              <BreederMatchmaking />
            </TabsContent>
          </Tabs>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Breeders;
