import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Heart, Share2, Activity, ChevronDown, Camera, Video } from 'lucide-react';
import ScrollAnimatedCard from '@/components/ScrollAnimatedCard';

interface PetPortfolioProps {
  petId: string;
}

const PetPortfolio = ({ petId }: PetPortfolioProps) => {
  const [isFavorited, setIsFavorited] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHealthOpen, setIsHealthOpen] = useState(false);
  const [isPersonalityOpen, setIsPersonalityOpen] = useState(false);
  const [isBreedOpen, setIsBreedOpen] = useState(false);

  // Sample pet data
  const petData = {
    name: "Bella",
    breed: "Golden Retriever",
    age: "8 weeks",
    gender: "Female",
    price: "$2,500",
    image: "https://images.unsplash.com/photo-1535268647677-300dbf3d78d1",
    images: [
      "https://images.unsplash.com/photo-1535268647677-300dbf3d78d1",
      "https://images.unsplash.com/photo-1552053831-71594a27632d",
      "https://images.unsplash.com/photo-1543163521-1bf539c55dd2"
    ],
    videos: ["sample-video-1.mp4"],
    breeder: {
      name: "Golden Paws Breeding",
      rating: 4.9,
      verified: true
    },
    healthRecords: {
      vaccinations: [
        { name: "DHPP", date: "2024-01-15", nextDue: "2024-02-15" },
        { name: "Rabies", date: "2024-01-20", nextDue: "2025-01-20" }
      ],
      healthChecks: [
        { type: "Vet Examination", date: "2024-01-10", result: "Excellent" },
        { type: "Heart Screening", date: "2024-01-12", result: "Normal" }
      ],
      geneticTests: [
        { test: "Hip Dysplasia", result: "Clear" },
        { test: "Elbow Dysplasia", result: "Clear" },
        { test: "Eye Clearance", result: "Clear" }
      ]
    },
    personality: {
      traits: ["Friendly", "Energetic", "Intelligent", "Loyal"],
      temperament: "Calm and gentle, great with children",
      socialization: "Well-socialized with other dogs and people",
      training: "Basic commands, house-trained"
    },
    breedInfo: {
      origin: "Scotland",
      lifespan: "10-12 years",
      size: "Large (55-75 lbs)",
      exerciseNeeds: "High",
      groomingNeeds: "Moderate to High",
      characteristics: [
        "Excellent family dog",
        "Highly trainable",
        "Good with children",
        "Requires regular exercise"
      ]
    }
  };

  return (
    <div className="max-w-sm mx-auto p-4 space-y-6 pb-32">
      {/* Mobile Header */}
      <div className="space-y-4">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-bidbreed-dark-text">{petData.name}</h1>
            <p className="text-gray-600">{petData.breed}</p>
            <p className="text-sm text-gray-500">{petData.age} • {petData.gender}</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFavorited(!isFavorited)}
              className={`h-10 w-10 ${isFavorited ? "bg-red-50 border-red-200" : ""}`}
            >
              <Heart size={16} className={isFavorited ? "text-red-500 fill-current" : ""} />
            </Button>
            <Button variant="outline" size="sm" className="h-10 w-10">
              <Share2 size={16} />
            </Button>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          <div className="text-2xl font-bold text-bidbreed-purple">{petData.price}</div>
          <Badge variant="outline" className="text-green-600 border-green-200">
            Available
          </Badge>
          {petData.breeder.verified && (
            <Badge className="bg-green-100 text-green-800">
              Verified Breeder
            </Badge>
          )}
        </div>
      </div>

      {/* Mobile Image Gallery */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="relative">
            <img 
              src={petData.images[currentImageIndex]} 
              alt={`${petData.name} ${currentImageIndex + 1}`}
              className="w-full h-48 object-cover"
            />
            <div className="absolute bottom-3 right-3 flex gap-2">
              <Badge className="bg-black/50 text-white text-xs">
                <Camera size={12} className="mr-1" />
                {petData.images.length}
              </Badge>
              <Badge className="bg-black/50 text-white text-xs">
                <Video size={12} className="mr-1" />
                {petData.videos.length}
              </Badge>
            </div>
            <div className="absolute bottom-3 left-3">
              <div className="flex gap-1">
                {petData.images.map((_, index) => (
                  <div
                    key={index}
                    className={`w-2 h-2 rounded-full ${
                      index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
          
          <div className="p-3">
            <div className="flex gap-2 overflow-x-auto">
              {petData.images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 ${
                    index === currentImageIndex ? 'border-bidbreed-purple' : 'border-transparent'
                  }`}
                >
                  <img 
                    src={img} 
                    alt={`${petData.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mobile Information Sections */}
      <div className="space-y-4">
        {/* Health Records */}
        <Collapsible open={isHealthOpen} onOpenChange={setIsHealthOpen}>
          <CollapsibleTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-between h-12 text-left"
            >
              <div className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                <span className="font-medium">Health Records</span>
              </div>
              <ChevronDown className={`h-4 w-4 transition-transform ${isHealthOpen ? 'rotate-180' : ''}`} />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2">
            <Card>
              <CardContent className="p-4 space-y-4">
                <div>
                  <h4 className="font-semibold mb-2 text-sm">Vaccinations</h4>
                  <div className="space-y-2">
                    {petData.healthRecords.vaccinations.map((vacc, index) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded text-sm">
                        <span>{vacc.name}</span>
                        <span className="text-gray-600">{vacc.date}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2 text-sm">Genetic Tests</h4>
                  <div className="space-y-2">
                    {petData.healthRecords.geneticTests.map((test, index) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded text-sm">
                        <span>{test.test}</span>
                        <Badge variant="secondary" className="text-green-600 text-xs">
                          {test.result}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </CollapsibleContent>
        </Collapsible>

        {/* Personality */}
        <Collapsible open={isPersonalityOpen} onOpenChange={setIsPersonalityOpen}>
          <CollapsibleTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-between h-12 text-left"
            >
              <span className="font-medium">Personality & Temperament</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${isPersonalityOpen ? 'rotate-180' : ''}`} />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2">
            <Card>
              <CardContent className="p-4 space-y-4">
                <div>
                  <h4 className="font-semibold mb-2 text-sm">Personality Traits</h4>
                  <div className="flex flex-wrap gap-2">
                    {petData.personality.traits.map((trait, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {trait}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2 text-sm">Temperament</h4>
                  <p className="text-gray-600 text-sm">{petData.personality.temperament}</p>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2 text-sm">Training Status</h4>
                  <p className="text-gray-600 text-sm">{petData.personality.training}</p>
                </div>
              </CardContent>
            </Card>
          </CollapsibleContent>
        </Collapsible>

        {/* Breed Information */}
        <Collapsible open={isBreedOpen} onOpenChange={setIsBreedOpen}>
          <CollapsibleTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-between h-12 text-left"
            >
              <span className="font-medium">Breed Information</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${isBreedOpen ? 'rotate-180' : ''}`} />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2">
            <Card>
              <CardContent className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-xs text-gray-600">Origin:</span>
                    <div className="font-medium text-sm">{petData.breedInfo.origin}</div>
                  </div>
                  <div>
                    <span className="text-xs text-gray-600">Lifespan:</span>
                    <div className="font-medium text-sm">{petData.breedInfo.lifespan}</div>
                  </div>
                  <div>
                    <span className="text-xs text-gray-600">Size:</span>
                    <div className="font-medium text-sm">{petData.breedInfo.size}</div>
                  </div>
                  <div>
                    <span className="text-xs text-gray-600">Exercise:</span>
                    <div className="font-medium text-sm">{petData.breedInfo.exerciseNeeds}</div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2 text-sm">Characteristics</h4>
                  <div className="space-y-1">
                    {petData.breedInfo.characteristics.map((char, index) => (
                      <div key={index} className="text-gray-600 text-xs">• {char}</div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </CollapsibleContent>
        </Collapsible>
      </div>

      {/* Scroll Animated Action Buttons */}
      <ScrollAnimatedCard 
        className="fixed bottom-20 left-0 right-0 z-40"
        fadeThreshold={150}
      >
        <div className="p-4 bg-white border-t">
          <div className="max-w-sm mx-auto space-y-3">
            <Button size="lg" className="w-full bg-bidbreed-purple hover:bg-bidbreed-deep-purple h-12">
              Contact Breeder
            </Button>
            <div className="grid grid-cols-2 gap-3">
              <Button size="lg" variant="outline" className="border-bidbreed-purple text-bidbreed-purple h-12">
                Schedule Visit
              </Button>
              <Button size="lg" variant="outline" className="h-12">
                More Info
              </Button>
            </div>
          </div>
        </div>
      </ScrollAnimatedCard>
    </div>
  );
};

export default PetPortfolio;
