
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Heart, Share2, MessageCircle, Calendar, Award, Shield } from 'lucide-react';

interface AnimalDetailsProps {
  isOpen: boolean;
  onClose: () => void;
  animal: {
    id: string;
    name: string;
    breed: string;
    age: string;
    image: string;
    price: string;
    gender: 'Male' | 'Female';
  };
}

const AnimalDetails = ({ isOpen, onClose, animal }: AnimalDetailsProps) => {
  const mockHealthRecords = [
    { date: '2024-01-15', type: 'Vaccination', description: 'Annual vaccinations completed' },
    { date: '2024-01-10', type: 'Health Check', description: 'General health examination - Excellent condition' },
    { date: '2023-12-20', type: 'Deworming', description: 'Routine deworming treatment' },
  ];

  const mockBreedingInfo = {
    lineage: 'Champion bloodline with 3 generations of show winners',
    registration: 'AKC Registration #ABC12345',
    certifications: ['Health Certified', 'Genetic Testing Complete', 'Show Quality'],
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-bidbreed-dark-text">
            {animal.name} - {animal.breed}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Main Image and Basic Info */}
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1">
              <img 
                src={animal.image} 
                alt={animal.name}
                className="w-full h-64 md:h-80 object-cover rounded-lg"
              />
            </div>
            
            <div className="flex-1 space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-blue-50 text-blue-700">
                  {animal.gender}
                </Badge>
                <Badge variant="outline" className="bg-green-50 text-green-700">
                  {animal.age}
                </Badge>
              </div>
              
              <div className="text-3xl font-bold text-bidbreed-purple">
                {animal.price}
              </div>
              
              <div className="space-y-2">
                <h3 className="font-semibold text-bidbreed-dark-text">Quick Details</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <p><strong>Breed:</strong> {animal.breed}</p>
                  <p><strong>Age:</strong> {animal.age}</p>
                  <p><strong>Gender:</strong> {animal.gender}</p>
                  <p><strong>Location:</strong> California, USA</p>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button className="flex-1 bg-bidbreed-purple hover:bg-bidbreed-deep-purple">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Contact Breeder
                </Button>
                <Button variant="outline" size="icon">
                  <Heart className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="icon">
                  <Share2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
          
          {/* Health Records */}
          <div className="bg-white border rounded-lg p-4">
            <h3 className="font-semibold text-bidbreed-dark-text mb-4 flex items-center">
              <Shield className="w-5 h-5 mr-2 text-green-600" />
              Health Records
            </h3>
            <div className="space-y-3">
              {mockHealthRecords.map((record, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <Calendar className="w-4 h-4 text-gray-500 mt-1" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{record.type}</span>
                      <span className="text-xs text-gray-500">{record.date}</span>
                    </div>
                    <p className="text-sm text-gray-600">{record.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Breeding Information */}
          <div className="bg-white border rounded-lg p-4">
            <h3 className="font-semibold text-bidbreed-dark-text mb-4 flex items-center">
              <Award className="w-5 h-5 mr-2 text-bidbreed-purple" />
              Breeding Information
            </h3>
            <div className="space-y-3">
              <div>
                <h4 className="font-medium text-sm text-gray-700">Lineage</h4>
                <p className="text-sm text-gray-600">{mockBreedingInfo.lineage}</p>
              </div>
              <div>
                <h4 className="font-medium text-sm text-gray-700">Registration</h4>
                <p className="text-sm text-gray-600">{mockBreedingInfo.registration}</p>
              </div>
              <div>
                <h4 className="font-medium text-sm text-gray-700">Certifications</h4>
                <div className="flex flex-wrap gap-2 mt-1">
                  {mockBreedingInfo.certifications.map((cert, index) => (
                    <Badge key={index} variant="secondary" className="bg-green-100 text-green-800">
                      {cert}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          {/* Breeder Information */}
          <div className="bg-white border rounded-lg p-4">
            <h3 className="font-semibold text-bidbreed-dark-text mb-4">Breeder Information</h3>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-bidbreed-purple/10 flex items-center justify-center">
                <span className="text-bidbreed-purple font-semibold">JD</span>
              </div>
              <div>
                <p className="font-medium">John Doe's Premium Kennels</p>
                <p className="text-sm text-gray-600">Verified Breeder • 15 years experience</p>
                <p className="text-sm text-gray-600">⭐ 4.9 rating (127 reviews)</p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AnimalDetails;
