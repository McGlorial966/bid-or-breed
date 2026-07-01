import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Mail, Phone, Heart, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SendInquiryModal from '@/components/animals/SendInquiryModal';

const BreederProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [breeder, setBreeder] = useState<any>(null);
  const [business, setBusiness] = useState<any>(null);
  const [animals, setAnimals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [favorited, setFavorited] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      const [{ data: b }, { data: bp }, { data: a }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', id).maybeSingle(),
        supabase
          .from('business_profiles')
          .select('*')
          .eq('user_id', id)
          .eq('business_type', 'breeder')
          .eq('is_active', true)
          .maybeSingle(),
        supabase
          .from('animals')
          .select('*')
          .eq('breeder_id', id)
          .eq('status', 'available')
          .order('created_at', { ascending: false }),
      ]);
      setBreeder(b);
      setBusiness(bp);
      setAnimals(a || []);
      setLoading(false);
    })();
  }, [id]);

  useEffect(() => {
    if (!user || !id) return;
    (async () => {
      const { data } = await supabase
        .from('user_favorite_breeders')
        .select('id')
        .eq('user_id', user.id)
        .eq('breeder_id', id)
        .maybeSingle();
      setFavorited(!!data);
    })();
  }, [user, id]);

  const toggleFav = async () => {
    if (!user) { toast.error('Please sign in to save favorites'); return; }
    if (!id) return;
    if (favorited) {
      await supabase.from('user_favorite_breeders').delete().eq('user_id', user.id).eq('breeder_id', id);
      setFavorited(false);
      toast.success('Removed from favorites');
    } else {
      await supabase.from('user_favorite_breeders').insert({ user_id: user.id, breeder_id: id });
      setFavorited(true);
      toast.success('Added to favorites');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow max-w-4xl mx-auto p-6 w-full">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-40" />
            <div className="h-32 bg-muted rounded" />
            <div className="h-64 bg-muted rounded" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!breeder) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">Breeder Not Found</h1>
            <Button onClick={() => navigate('/breeders')}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const name = business?.business_name || breeder.business_name || breeder.full_name || 'Unnamed Breeder';
  const location =
    [breeder.city, breeder.state].filter(Boolean).join(', ') ||
    business?.business_address ||
    '';
  const description = business?.business_description || breeder.bio || '';
  const avatarUrl = business?.business_logo_url || breeder.profile_image_url;
  const phone = business?.business_phone || breeder.phone;
  const website = business?.website_url;
  const specializations: string[] = business?.specializations || [];
  const breeds: string[] = business?.available_breeds || [];
  const services: string[] = business?.services_offered || [];
  const isSelf = user?.id === breeder.id;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <div className="max-w-4xl mx-auto p-4 space-y-6 w-full">
          <div className="flex items-center justify-between">
            <Button variant="outline" onClick={() => navigate('/breeders')}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Breeders
            </Button>
            {!isSelf && (
              <Button variant={favorited ? 'default' : 'outline'} size="icon" onClick={toggleFav}>
                <Heart className={`h-4 w-4 ${favorited ? 'fill-current' : ''}`} />
              </Button>
            )}
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-start gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={avatarUrl} />
                  <AvatarFallback>{name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <CardTitle className="text-2xl">{name}</CardTitle>
                    {breeder.verification_status === 'verified' && (
                      <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
                        <Shield className="h-3 w-3" /> Verified
                      </Badge>
                    )}
                    {business?.years_in_business ? (
                      <Badge variant="secondary">{business.years_in_business}+ yrs</Badge>
                    ) : null}
                  </div>
                  {location && (
                    <div className="flex items-center text-sm text-muted-foreground mt-1">
                      <MapPin className="mr-1 h-3 w-3" /> {location}
                    </div>
                  )}
                  {website && (
                    <a href={website} target="_blank" rel="noreferrer" className="text-xs text-primary underline mt-1 inline-block">
                      {website}
                    </a>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {description && <p className="text-muted-foreground whitespace-pre-line">{description}</p>}

              {specializations.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">Specializations</p>
                  <div className="flex flex-wrap gap-1">
                    {specializations.map((s) => <Badge key={s} variant="outline">{s}</Badge>)}
                  </div>
                </div>
              )}
              {breeds.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">Breeds</p>
                  <div className="flex flex-wrap gap-1">
                    {breeds.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}
                  </div>
                </div>
              )}
              {services.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">Services</p>
                  <div className="flex flex-wrap gap-1">
                    {services.map((s) => <Badge key={s} variant="outline">{s}</Badge>)}
                  </div>
                </div>
              )}

              {!isSelf && (
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => {
                    if (!user) { toast.error('Please sign in'); navigate('/login'); return; }
                    setInquiryOpen(true);
                  }}>
                    <Mail className="mr-2 h-4 w-4" /> Send Inquiry
                  </Button>
                  {phone && (
                    <Button variant="outline" asChild>
                      <a href={`tel:${phone}`}><Phone className="mr-2 h-4 w-4" /> Call</a>
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Available Animals ({animals.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {animals.length === 0 ? (
                <p className="text-muted-foreground text-sm">No active listings right now.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {animals.map(a => (
                    <Link key={a.id} to={`/animals/${a.id}`} className="border rounded-lg overflow-hidden hover:shadow-md transition">
                      <div className="aspect-square bg-muted overflow-hidden">
                        <img
                          src={a.images?.[0] || '/placeholder.svg'}
                          alt={a.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-3">
                        <p className="font-semibold truncate">{a.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{a.breed}</p>
                        {a.price != null && (
                          <p className="text-sm font-bold mt-1">${Number(a.price).toLocaleString()}</p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />

      <SendInquiryModal
        isOpen={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        breederId={breeder.id}
        breederName={name}
      />
    </div>
  );
};

export default BreederProfile;
