import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Share2, Calendar, MapPin, Eye, Phone, Mail, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import RequestVisitModal from '@/components/animals/RequestVisitModal';
import SendInquiryModal from '@/components/animals/SendInquiryModal';
import { useFavoriteAnimal } from '@/hooks/useFavoriteAnimal';
import { getOrCreateDirectRoom } from '@/lib/directChat';

interface Animal {
  id: string;
  name: string;
  species: string;
  breed: string;
  age_months: number;
  gender: string;
  price: number;
  description: string;
  status: string;
  vaccination_status: string;
  health_status: string;
  registration_number: string;
  views_count: number;
  breeder_id: string;
  created_at: string;
  images: string[];
}

interface Breeder {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  profile_image_url: string;
  city: string;
  state: string;
  specialization: string[];
}

const AnimalDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [animal, setAnimal] = useState<Animal | null>(null);
  const [breeder, setBreeder] = useState<Breeder | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  const { isFavorited, toggle: toggleFavorite } = useFavoriteAnimal(id);

  useEffect(() => {
    if (id) {
      fetchAnimalDetails();
      supabase.rpc('increment_animal_views', { p_animal_id: id });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchAnimalDetails = async () => {
    try {
      const { data: animalData, error: animalError } = await supabase
        .from('animals')
        .select('*')
        .eq('id', id)
        .single();
      if (animalError) throw animalError;
      setAnimal(animalData as any);

      const { data: breederData, error: breederError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', animalData.breeder_id)
        .single();
      if (breederError) throw breederError;
      setBreeder(breederData as any);
    } catch (error) {
      console.error('Error fetching animal details:', error);
      toast({ title: 'Error', description: 'Failed to load animal details.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const requireAuth = (then: () => void) => {
    if (!user) {
      toast({ title: 'Login Required', description: 'Please login to continue.', variant: 'destructive' });
      navigate('/login');
      return;
    }
    then();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${animal?.name} - ${animal?.breed}`,
          text: `Check out this ${animal?.breed} available for adoption!`,
          url: window.location.href,
        });
      } catch (e) { /* noop */ }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({ title: 'Link Copied', description: 'Animal link copied to clipboard!' });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-4xl mx-auto animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-32" />
          <div className="h-64 bg-muted rounded" />
          <div className="h-32 bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (!animal || !breeder) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Animal Not Found</h1>
          <p className="text-muted-foreground mb-4">The animal you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/animals')}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Animals
          </Button>
        </div>
      </div>
    );
  }

  const ageInYears = Math.floor(animal.age_months / 12);
  const remainingMonths = animal.age_months % 12;
  const ageDisplay = ageInYears > 0
    ? `${ageInYears} year${ageInYears > 1 ? 's' : ''}${remainingMonths > 0 ? ` ${remainingMonths} month${remainingMonths > 1 ? 's' : ''}` : ''}`
    : `${animal.age_months} month${animal.age_months !== 1 ? 's' : ''}`;

  const images = (animal.images && animal.images.length > 0) ? animal.images : ['/placeholder.svg'];
  const isOwnListing = user?.id === animal.breeder_id;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-4 space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={() => navigate('/animals')}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Animals
          </Button>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={handleShare}>
              <Share2 className="h-4 w-4" />
            </Button>
            <Button
              variant={isFavorited ? 'default' : 'outline'}
              size="icon"
              onClick={toggleFavorite}
            >
              <Heart className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} />
            </Button>
          </div>
        </div>

        {/* Gallery */}
        <div className="space-y-2">
          <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-muted">
            <img src={images[activeImage]} alt={animal.name} className="w-full h-full object-cover" />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((url, i) => (
                <button
                  key={url + i}
                  onClick={() => setActiveImage(i)}
                  className={`h-16 w-16 flex-shrink-0 rounded-md overflow-hidden border-2 ${i === activeImage ? 'border-primary' : 'border-transparent'}`}
                >
                  <img src={url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl">{animal.name}</CardTitle>
                    <p className="text-lg text-muted-foreground">{animal.breed}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="secondary">{animal.species}</Badge>
                      <Badge variant="outline">{animal.gender}</Badge>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Eye className="mr-1 h-3 w-3" />
                        {animal.views_count} views
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-bidbreed-brand-green">
                      ${animal.price?.toLocaleString()}
                    </p>
                    <Badge className="bg-green-100 text-green-800">{animal.status}</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><span className="font-medium">Age:</span> {ageDisplay}</div>
                  <div><span className="font-medium">Vaccination:</span> {animal.vaccination_status || 'Not specified'}</div>
                  <div><span className="font-medium">Health:</span> {animal.health_status || 'Not specified'}</div>
                  <div><span className="font-medium">Registration:</span> {animal.registration_number || 'Not registered'}</div>
                </div>
                <div>
                  <h3 className="font-medium mb-2">Description</h3>
                  <p className="text-muted-foreground">{animal.description || 'No description available.'}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle>Breeder Information</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div
                  className="flex items-center gap-3 cursor-pointer"
                  onClick={() => navigate(`/breeders/${breeder.id}`)}
                >
                  <Avatar>
                    <AvatarImage src={breeder.profile_image_url} />
                    <AvatarFallback>
                      {breeder.full_name?.split(' ').map(n => n[0]).join('') || 'BR'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{breeder.full_name}</p>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <MapPin className="mr-1 h-3 w-3" />
                      {[breeder.city, breeder.state].filter(Boolean).join(', ') || 'Location not set'}
                    </div>
                  </div>
                </div>

                {breeder.specialization && breeder.specialization.length > 0 && (
                  <div>
                    <p className="font-medium text-sm mb-2">Specialization</p>
                    <div className="flex flex-wrap gap-1">
                      {breeder.specialization.map((spec, index) => (
                        <Badge key={index} variant="outline" className="text-xs">{spec}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {!isOwnListing && (
                  <div className="space-y-2">
                    <Button
                      className="w-full bg-bidbreed-brand-green hover:bg-bidbreed-deep-green"
                      onClick={() => requireAuth(() => setIsScheduleOpen(true))}
                    >
                      <Calendar className="mr-2 h-4 w-4" /> Schedule Visit
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => requireAuth(async () => {
                        try {
                          const roomId = await getOrCreateDirectRoom(user!.id, animal.breeder_id);
                          navigate(`/messages/${roomId}`);
                        } catch (e) {
                          console.error(e);
                          toast({ title: 'Unable to start chat', description: 'Please try again.', variant: 'destructive' });
                        }
                      })}
                    >
                      <MessageCircle className="mr-2 h-4 w-4" /> Message Breeder
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => requireAuth(() => setIsInquiryOpen(true))}
                    >
                      <Mail className="mr-2 h-4 w-4" /> Send Inquiry
                    </Button>
                    {breeder.phone && (
                      <Button variant="outline" className="w-full" asChild>
                        <a href={`tel:${breeder.phone}`}>
                          <Phone className="mr-2 h-4 w-4" /> Call Breeder
                        </a>
                      </Button>
                    )}
                  </div>
                )}
                {isOwnListing && (
                  <p className="text-sm text-muted-foreground">This is your listing.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <RequestVisitModal
        isOpen={isScheduleOpen}
        onClose={() => setIsScheduleOpen(false)}
        animalId={animal.id}
        breederId={animal.breeder_id}
        animalName={animal.name}
      />
      <SendInquiryModal
        isOpen={isInquiryOpen}
        onClose={() => setIsInquiryOpen(false)}
        breederId={animal.breeder_id}
        breederName={breeder.full_name}
        animalId={animal.id}
        animalName={animal.name}
      />
    </div>
  );
};

export default AnimalDetails;
