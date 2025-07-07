
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, Eye } from 'lucide-react';
import AnimalDetails from './AnimalDetails';

interface AnimalCardProps {
  id: string;
  name: string;
  breed: string;
  age: string;
  image: string;
  price: string;
  gender: 'Male' | 'Female';
}

const AnimalCard = ({ id, name, breed, age, image, price, gender }: AnimalCardProps) => {
  const [showDetails, setShowDetails] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  return (
    <>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
        <div className="relative">
          <img 
            src={image} 
            alt={name}
            className="w-full h-48 object-cover"
          />
          <button
            onClick={() => setIsLiked(!isLiked)}
            className={`absolute top-2 right-2 p-2 rounded-full transition-colors ${
              isLiked 
                ? 'bg-red-500 text-white' 
                : 'bg-white/80 text-gray-600 hover:bg-white hover:text-red-500'
            }`}
          >
            <Heart size={16} className={isLiked ? 'fill-current' : ''} />
          </button>
          <Badge 
            variant="secondary" 
            className={`absolute top-2 left-2 ${
              gender === 'Male' ? 'bg-blue-100 text-blue-800' : 'bg-pink-100 text-pink-800'
            }`}
          >
            {gender}
          </Badge>
        </div>
        
        <CardContent className="p-4">
          <div className="space-y-2">
            <h3 className="font-semibold text-lg text-bidbreed-dark-text">{name}</h3>
            <p className="text-sm text-gray-600">{breed}</p>
            <p className="text-sm text-gray-500">{age}</p>
            
            <div className="flex items-center justify-between pt-2">
              <span className="text-xl font-bold text-bidbreed-purple">{price}</span>
              <Button 
                size="sm" 
                className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple"
                onClick={() => setShowDetails(true)}
              >
                <Eye className="w-4 h-4 mr-1" />
                View Details
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <AnimalDetails
        isOpen={showDetails}
        onClose={() => setShowDetails(false)}
        animal={{ id, name, breed, age, image, price, gender }}
      />
    </>
  );
};

export default AnimalCard;
