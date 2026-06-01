import React, { useMemo, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BreederCard from '@/components/BreederCard';
import BreederMatchmaking from '@/components/BreederMatchmaking';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search } from 'lucide-react';
import { useBreeders } from '@/hooks/useBreeders';

const ALL = '__all__';

const Breeders = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState(ALL);
  const { breeders, loading } = useBreeders();

  const locationOptions = useMemo(() => {
    const set = new Set<string>();
    breeders.forEach(b => { if (b.location && b.location !== 'Location not specified') set.add(b.location); });
    return Array.from(set).sort();
  }, [breeders]);

  const filteredBreeders = breeders.filter(b => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || b.name.toLowerCase().includes(q) || b.specialty.toLowerCase().includes(q) || (b.description || '').toLowerCase().includes(q);
    const matchesLocation = locationFilter === ALL || b.location === locationFilter;
    return matchesSearch && matchesLocation;
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-bidbreed-dark-text mb-2">Find Verified Breeders</h1>
            <p className="text-gray-600">Connect with trusted breeders on the platform</p>
          </div>

          <Tabs defaultValue="browse" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 max-w-md">
              <TabsTrigger value="browse">Browse All</TabsTrigger>
              <TabsTrigger value="matchmaking">Smart Match</TabsTrigger>
            </TabsList>

            <TabsContent value="browse" className="space-y-6">
              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search breeders, breeds, or bio..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <Select value={locationFilter} onValueChange={setLocationFilter}>
                    <SelectTrigger><SelectValue placeholder="Location" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL}>All Locations</SelectItem>
                      {locationOptions.map(loc => (
                        <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {loading ? (
                <div className="text-center py-12 text-gray-500">Loading breeders...</div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredBreeders.map(breeder => (
                      <BreederCard key={breeder.id} {...breeder} />
                    ))}
                  </div>

                  {filteredBreeders.length === 0 && (
                    <div className="text-center py-12">
                      <Search size={48} className="mx-auto text-gray-400 mb-4" />
                      <h3 className="text-lg font-semibold text-gray-600 mb-2">No breeders found</h3>
                      <p className="text-gray-500">Try adjusting your search criteria.</p>
                    </div>
                  )}
                </>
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
