
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, MapPin, Phone, Mail, Globe, Star, MessageCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import ProfilePreview from './ProfilePreview';

interface BusinessProfile {
  id: string;
  user_id?: string; // Added to enable messaging (optional for mock data)
  business_name: string;
  business_description: string;
  business_address: string;
  business_phone: string;
  business_email: string;
  website_url: string;
  specializations: string[];
  available_breeds: string[];
  years_in_business: number;
  business_logo_url: string;
  business_images: string[];
  services_offered: string[];
  created_at: string;
  // Profile data for messaging
  full_name?: string;
  email?: string;
  profile_image_url?: string;
  account_type?: string;
}

const FindBreedersPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [breeders, setBreeders] = useState<BusinessProfile[]>([]);
  const [filteredBreeders, setFilteredBreeders] = useState<BusinessProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBreed, setSelectedBreed] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProfile, setSelectedProfile] = useState<BusinessProfile | null>(null);
  const [showProfilePreview, setShowProfilePreview] = useState(false);
  const [initiatingChat, setInitiatingChat] = useState<Record<string, boolean>>({});
  const { toast } = useToast();

  const availableBreeds = [
    'Labrador Retriever', 'German Shepherd', 'Golden Retriever', 'French Bulldog',
    'Bulldog', 'Poodle', 'Beagle', 'Rottweiler', 'Yorkshire Terrier', 'Dachshund',
    'Siberian Husky', 'Boxer', 'Border Collie', 'Great Dane', 'Shih Tzu'
  ];

  useEffect(() => {
    fetchBreeders();
  }, []);

  useEffect(() => {
    filterBreeders();
  }, [searchTerm, selectedBreed, breeders]);

  const openProfilePreview = (breeder: BusinessProfile) => {
    setSelectedProfile(breeder);
    setShowProfilePreview(true);
  };

  const startPrivateChat = async (targetUserId: string) => {
    if (!user) return;

    setInitiatingChat(prev => ({ ...prev, [targetUserId]: true }));

    try {
      // Check if a private room already exists between the two users
      const { data: existingParticipants, error: participantsError } = await supabase
        .from('chat_participants')
        .select(`
          room_id,
          chat_rooms!inner(room_type)
        `)
        .in('user_id', [user.id, targetUserId]);

      if (participantsError) throw participantsError;

      // Find rooms where both users are participants and it's a private room
      const roomCounts: Record<string, number> = {};
      const privateRooms: string[] = [];

      existingParticipants.forEach(participant => {
        if (participant.chat_rooms.room_type === 'private') {
          roomCounts[participant.room_id] = (roomCounts[participant.room_id] || 0) + 1;
          privateRooms.push(participant.room_id);
        }
      });

      // Find a room where both users are participants (count = 2)
      const existingRoomId = Object.keys(roomCounts).find(roomId => roomCounts[roomId] === 2);

      if (existingRoomId) {
        navigate(`/messages/${existingRoomId}`);
        return;
      }

      // Create a new private room
      const { data: newRoom, error: roomError } = await supabase
        .from('chat_rooms')
        .insert({
          room_type: 'private',
          name: null, // Private rooms don't need names
        })
        .select()
        .single();

      if (roomError) throw roomError;

      // Add both users as participants
      const { error: participantError } = await supabase
        .from('chat_participants')
        .insert([
          { room_id: newRoom.id, user_id: user.id },
          { room_id: newRoom.id, user_id: targetUserId },
        ]);

      if (participantError) throw participantError;

      navigate(`/messages/${newRoom.id}`);
    } catch (error) {
      console.error('Error starting chat:', error);
    } finally {
      setInitiatingChat(prev => ({ ...prev, [targetUserId]: false }));
    }
  };

  const fetchBreeders = async () => {
    try {
      const { data, error } = await supabase
        .rpc('get_public_business_listings', { business_type_param: 'breeder' });

      if (error) throw error;

      // Add mock data if no real data exists
      const mockBreeders: BusinessProfile[] = [
        {
          id: '1',
          business_name: 'Premium Paws Kennel',
          business_description: 'Specializing in champion bloodline German Shepherds and Labradors with over 15 years of experience.',
          business_address: 'Cape Town, South Africa',
          business_phone: '+27 21 555 0123',
          business_email: 'info@premiumpaws.co.za',
          website_url: 'https://premiumpaws.co.za',
          specializations: ['German Shepherd', 'Labrador Retriever'],
          available_breeds: ['German Shepherd', 'Labrador Retriever', 'Golden Retriever'],
          years_in_business: 15,
          business_logo_url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=100&h=100&fit=crop',
          business_images: ['https://images.unsplash.com/photo-1587300003388-59208cc962cb'],
          services_offered: ['Breeding', 'Training', 'Health Testing'],
          created_at: '2024-01-15T10:00:00Z'
        },
        {
          id: '2',
          business_name: 'Royal Canine Breeders',
          business_description: 'Family-owned business breeding French Bulldogs and Pugs with focus on health and temperament.',
          business_address: 'Johannesburg, South Africa',
          business_phone: '+27 11 555 0456',
          business_email: 'contact@royalcanine.co.za',
          website_url: 'https://royalcanine.co.za',
          specializations: ['French Bulldog', 'Pug'],
          available_breeds: ['French Bulldog', 'Pug', 'Boston Terrier'],
          years_in_business: 8,
          business_logo_url: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=100&h=100&fit=crop',
          business_images: ['https://images.unsplash.com/photo-1583337130417-3346a1be7dee'],
          services_offered: ['Breeding', 'Grooming', 'Veterinary Care'],
          created_at: '2024-02-10T14:30:00Z'
        }
      ];

      // Transform the secure function data to match BusinessProfile interface
      const transformedData = data?.map(item => ({
        ...item,
        business_address: '', // Not exposed for security
        business_phone: '', // Not exposed for security  
        business_email: '', // Not exposed for security
        business_type: item.business_type,
        operating_hours: null,
        social_media_links: null,
        license_number: '',
        is_active: true,
        updated_at: item.created_at
      })) || [];

      setBreeders(transformedData.length ? transformedData : mockBreeders);
    } catch (error) {
      console.error('Error fetching breeders:', error);
      toast({
        title: "Error",
        description: "Failed to load breeders",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterBreeders = () => {
    let filtered = breeders;

    if (searchTerm) {
      filtered = filtered.filter(breeder =>
        breeder.business_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        breeder.business_description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        breeder.available_breeds.some(breed => 
          breed.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    if (selectedBreed) {
      filtered = filtered.filter(breeder =>
        breeder.available_breeds.includes(selectedBreed)
      );
    }

    setFilteredBreeders(filtered);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-lg mb-4"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Filter */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search by kennel name, breed, or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <div className="flex flex-wrap gap-2">
          <Button
            variant={selectedBreed === '' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedBreed('')}
          >
            All Breeds
          </Button>
          {availableBreeds.map((breed) => (
            <Button
              key={breed}
              variant={selectedBreed === breed ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedBreed(breed)}
            >
              {breed}
            </Button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">
          {filteredBreeders.length} Breeder{filteredBreeders.length !== 1 ? 's' : ''} Found
        </h2>

        {filteredBreeders.map((breeder) => (
          <Card key={breeder.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <img
                  src={breeder.business_logo_url || '/placeholder.svg'}
                  alt={breeder.business_name}
                  className="w-full md:w-24 h-32 md:h-24 object-cover rounded-lg"
                />
                
                <div className="flex-1 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-start justify-between">
                    <div>
                      <h3 className="text-xl font-semibold">{breeder.business_name}</h3>
                      <div className="flex items-center text-sm text-gray-600 mt-1">
                        <Star className="h-4 w-4 mr-1 text-yellow-500" />
                        {breeder.years_in_business} years in business
                      </div>
                    </div>
                     <div className="flex gap-2 mt-2 md:mt-0">
                       <Button 
                         size="sm" 
                         className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple"
                         onClick={() => openProfilePreview(breeder)}
                       >
                         View Profile
                       </Button>
                       {breeder.user_id && (
                         <Button 
                           variant="outline" 
                           size="sm"
                           onClick={() => startPrivateChat(breeder.user_id!)}
                           disabled={initiatingChat[breeder.user_id]}
                         >
                           <MessageCircle className="w-4 h-4 mr-2" />
                           Message
                         </Button>
                       )}
                     </div>
                  </div>

                  <p className="text-gray-700">{breeder.business_description}</p>

                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="h-4 w-4 mr-2" />
                      {breeder.business_address}
                    </div>
                    {breeder.business_phone && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Phone className="h-4 w-4 mr-2" />
                        {breeder.business_phone}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div>
                      <span className="text-sm font-medium text-gray-700">Available Breeds:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {breeder.available_breeds.map((breed) => (
                          <Badge key={breed} variant="secondary" className="text-xs">
                            {breed}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    {breeder.services_offered.length > 0 && (
                      <div>
                        <span className="text-sm font-medium text-gray-700">Services:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {breeder.services_offered.map((service) => (
                            <Badge key={service} variant="outline" className="text-xs">
                              {service}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredBreeders.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-gray-500">No breeders found matching your criteria.</p>
              <Button 
                onClick={() => {
                  setSearchTerm('');
                  setSelectedBreed('');
                }}
                className="mt-4"
                variant="outline"
              >
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <ProfilePreview
        isOpen={showProfilePreview}
        onClose={() => setShowProfilePreview(false)}
        profile={selectedProfile}
        onMessage={selectedProfile?.user_id ? () => startPrivateChat(selectedProfile.user_id) : undefined}
        showBusinessInfo={true}
      />
    </div>
  );
};

export default FindBreedersPage;
