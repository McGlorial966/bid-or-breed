
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Clock, Heart, Eye, Award, Phone, Mail } from 'lucide-react';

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

interface AnimalDetailsModalProps {
  animal: Animal | null;
  isOpen: boolean;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  isFavorite: boolean;
}

const AnimalDetailsModal: React.FC<AnimalDetailsModalProps> = ({
  animal,
  isOpen,
  onClose,
  onToggleFavorite,
  isFavorite
}) => {
  if (!animal) return null;

  const getAgeDisplay = (months: number) => {
    if (months < 12) return `${months} months`;
    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;
    return remainingMonths > 0 ? `${years}y ${remainingMonths}m` : `${years} years`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{animal.name}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onToggleFavorite(animal.id)}
              className={isFavorite ? 'text-red-500' : 'text-gray-400'}
            >
              <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Image Gallery */}
          <div className="space-y-4">
            <img
              src={animal.images?.[0] || '/placeholder.svg'}
              alt={animal.name}
              className="w-full h-64 object-cover rounded-lg"
            />
            {animal.images && animal.images.length > 1 && (
              <div className="grid grid-cols-3 gap-2">
                {animal.images.slice(1, 4).map((image, index) => (
                  <img
                    key={index}
                    src={image}
                    alt={`${animal.name} ${index + 2}`}
                    className="w-full h-20 object-cover rounded-lg"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge variant="outline">{animal.species}</Badge>
              <Badge variant="outline">{animal.gender}</Badge>
              {animal.health_status === 'excellent' && (
                <Badge className="bg-green-100 text-green-800">
                  <Award className="h-3 w-3 mr-1" />
                  Excellent Health
                </Badge>
              )}
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Basic Information</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-gray-600">Breed:</span>
                  <p className="font-medium">{animal.breed}</p>
                </div>
                <div>
                  <span className="text-gray-600">Age:</span>
                  <p className="font-medium">{getAgeDisplay(animal.age_months)}</p>
                </div>
                <div>
                  <span className="text-gray-600">Price:</span>
                  <p className="font-bold text-bidbreed-purple text-lg">
                    ${animal.price?.toLocaleString() || 'Contact'}
                  </p>
                </div>
                <div>
                  <span className="text-gray-600">Views:</span>
                  <p className="font-medium flex items-center">
                    <Eye className="h-4 w-4 mr-1" />
                    {animal.views_count}
                  </p>
                </div>
              </div>
            </div>

            {animal.registration_number && (
              <div>
                <span className="text-gray-600 text-sm">Registration:</span>
                <p className="font-medium">{animal.registration_number}</p>
              </div>
            )}

            {animal.description && (
              <div>
                <h3 className="text-lg font-semibold">Description</h3>
                <p className="text-gray-700">{animal.description}</p>
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Health & Vaccination</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-gray-600">Health Status:</span>
                  <p className="font-medium capitalize">{animal.health_status || 'Not specified'}</p>
                </div>
                <div>
                  <span className="text-gray-600">Vaccination:</span>
                  <p className="font-medium capitalize">{animal.vaccination_status || 'Not specified'}</p>
                </div>
              </div>
            </div>

            {animal.location && (
              <div className="flex items-center text-gray-600">
                <MapPin className="h-4 w-4 mr-2" />
                <span>{animal.location}</span>
              </div>
            )}

            {animal.breeder_name && (
              <div>
                <h3 className="text-lg font-semibold">Breeder Information</h3>
                <p className="font-medium">{animal.breeder_name}</p>
              </div>
            )}

            <div className="flex gap-2 pt-4">
              <Button className="flex-1 bg-bidbreed-purple hover:bg-bidbreed-deep-purple">
                <Phone className="h-4 w-4 mr-2" />
                Contact Breeder
              </Button>
              <Button variant="outline" className="flex-1">
                <Mail className="h-4 w-4 mr-2" />
                Send Inquiry
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AnimalDetailsModal;
