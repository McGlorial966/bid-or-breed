
import React, { useState } from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Heart, Eye, MapPin, Clock, Award } from 'lucide-react';
import AnimalDetailsModal from './AnimalDetailsModal';
import { useAuthGuard } from '@/hooks/useAuthGuard';

interface Animal {
  id: string;
  name: string;
  species: string;
  breed: string;
  age_months: number;
  price: number;
  images: string[];
  gender: string;
  location?: string;
  breeder_name?: string;
  health_status?: string;
  views_count: number;
  created_at: string;
  description?: string;
  vaccination_status?: string;
  registration_number?: string;
}

interface EnhancedAnimalCardProps {
  animal: Animal;
  onViewDetails: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  isFavorite: boolean;
}

const EnhancedAnimalCard: React.FC<EnhancedAnimalCardProps> = ({
  animal,
  onViewDetails,
  onToggleFavorite,
  isFavorite
}) => {
  const { requireAuth } = useAuthGuard();
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const getAgeDisplay = (months: number) => {
    if (months < 12) return `${months} months`;
    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;
    return remainingMonths > 0 ? `${years}y ${remainingMonths}m` : `${years} years`;
  };

  const getTimeSince = (date: string) => {
    const now = new Date();
    const created = new Date(date);
    const diffTime = Math.abs(now.getTime() - created.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  const handleViewDetails = () => {
    setShowDetailsModal(true);
    onViewDetails(animal.id);
  };

  return (
    <>
      <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
        <div className="relative">
          <img
            src={animal.images?.[0] || '/placeholder.svg'}
            alt={animal.name}
            className="w-full h-48 object-cover"
          />
          
          <Button
            variant="ghost"
            size="sm"
            className={`absolute top-2 right-2 rounded-full p-2 ${
              isFavorite 
                ? 'bg-red-500 text-white hover:bg-red-600' 
                : 'bg-white/80 text-gray-600 hover:bg-white'
            }`}
            onClick={() => requireAuth(() => onToggleFavorite(animal.id), "add to favorites")}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
          </Button>

          {animal.health_status === 'excellent' && (
            <Badge className="absolute top-2 left-2 bg-green-500">
              <Award className="h-3 w-3 mr-1" />
              Excellent Health
            </Badge>
          )}

          {new Date(animal.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) && (
            <Badge className="absolute bottom-2 left-2 bg-bidbreed-purple">
              New
            </Badge>
          )}
        </div>

        <CardContent className="p-4">
          <div className="space-y-2">
            <div className="flex justify-between items-start">
              <h3 className="font-semibold text-lg truncate">{animal.name}</h3>
              <Badge variant="outline" className="ml-2">
                {animal.gender}
              </Badge>
            </div>
            
            <p className="text-sm text-gray-600">
              {animal.breed} • {getAgeDisplay(animal.age_months)}
            </p>
            
            <div className="flex items-center text-sm text-gray-500 space-x-4">
              <div className="flex items-center">
                <Eye className="h-4 w-4 mr-1" />
                {animal.views_count}
              </div>
              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                {getTimeSince(animal.created_at)}
              </div>
            </div>

            {animal.location && (
              <div className="flex items-center text-sm text-gray-500">
                <MapPin className="h-4 w-4 mr-1" />
                {animal.location}
              </div>
            )}

            {animal.breeder_name && (
              <p className="text-sm text-gray-600">
                Breeder: {animal.breeder_name}
              </p>
            )}
          </div>
        </CardContent>

        <CardFooter className="p-4 pt-0 flex justify-between items-center">
          <div className="text-xl font-bold text-bidbreed-purple">
            ${animal.price?.toLocaleString() || 'Contact'}
          </div>
          <Button
            onClick={() => requireAuth(handleViewDetails, "view animal details")}
            className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple"
          >
            View Details
          </Button>
        </CardFooter>
      </Card>

      <AnimalDetailsModal
        animal={animal}
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        onToggleFavorite={onToggleFavorite}
        isFavorite={isFavorite}
      />
    </>
  );
};

export default EnhancedAnimalCard;
