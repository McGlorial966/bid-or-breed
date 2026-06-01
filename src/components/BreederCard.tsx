
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Star, Shield, Heart } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

interface BreederCardProps {
  id: string;
  name: string;
  location: string;
  specialty: string;
  rating: number;
  reviewCount: number;
  verified: boolean;
  image: string;
  description: string;
  certifications: string[];
  activeListings: number;
}

const BreederCard = ({
  id,
  name,
  location,
  specialty,
  rating,
  reviewCount,
  verified,
  image,
  description,
  certifications,
  activeListings
}: BreederCardProps) => {
  const { user } = useAuth();
  const [favorited, setFavorited] = useState(false);

  useEffect(() => {
    if (!user) { setFavorited(false); return; }
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from('user_favorite_breeders')
        .select('id')
        .eq('user_id', user.id)
        .eq('breeder_id', id)
        .maybeSingle();
      if (!cancelled) setFavorited(!!data);
    })();
    return () => { cancelled = true; };
  }, [user, id]);

  const toggleFav = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast.error('Please sign in to save favorites'); return; }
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

  return (
    <Card className="overflow-hidden shadow-md">
      <div className="relative">
        <img
          src={image}
          alt={name}
          className="w-full h-48 object-cover"
        />
        <div className="absolute top-3 left-3 right-3 flex justify-between">
          <Button
            variant="outline"
            size="sm"
            className="bg-white/90 h-8 w-8 p-0"
            onClick={toggleFav}
            aria-label="Favorite breeder"
          >
            <Heart size={14} className={favorited ? 'fill-current text-red-500' : ''} />
          </Button>
          {verified && (
            <Badge className="bg-green-100 text-green-800 flex items-center gap-1 text-xs">
              <Shield size={12} />
              Verified
            </Badge>
          )}
        </div>
      </div>

      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-lg font-semibold text-bidbreed-dark-text flex-1 mr-2">
            {name}
          </h3>
          {rating > 0 && (
            <div className="flex items-center space-x-1 flex-shrink-0">
              <Star size={16} className="text-bidbreed-soft-orange fill-current" />
              <span className="text-sm font-semibold">{rating}</span>
              <span className="text-xs text-gray-500">({reviewCount})</span>
            </div>
          )}
        </div>

        <div className="flex items-center text-gray-600 mb-3">
          <MapPin size={14} className="mr-1 flex-shrink-0" />
          <span className="text-sm truncate">{location}</span>
        </div>

        <div className="mb-3">
          <Badge variant="outline" className="text-bidbreed-purple border-bidbreed-purple text-xs">
            {specialty}
          </Badge>
        </div>

        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{description}</p>

        {certifications.length > 0 && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-1">
              {certifications.slice(0, 1).map((cert, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {cert}
                </Badge>
              ))}
              {certifications.length > 1 && (
                <Badge variant="secondary" className="text-xs">
                  +{certifications.length - 1} more
                </Badge>
              )}
            </div>
          </div>
        )}

        <div className="flex justify-between items-center">
          <div className="text-sm text-gray-600">
            <span className="font-semibold">{activeListings}</span> listings
          </div>

          <Link to={`/breeders/${id}`}>
            <Button
              size="sm"
              className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple h-10 px-6"
            >
              View Profile
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};

export default BreederCard;
