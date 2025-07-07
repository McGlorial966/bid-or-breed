
import React, { useState, useRef } from 'react';
import { Camera, Upload, X, Search, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface PictureSearchProps {
  onClose: () => void;
  onSearch: (results: any) => void;
}

const PictureSearch = ({ onClose, onSearch }: PictureSearchProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file",
        variant: "destructive"
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    setIsLoading(true);
    try {
      // For now, we'll simulate image analysis
      // In a real implementation, you'd upload to Supabase Storage and use an AI service
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockResults = {
        breed: "Golden Retriever",
        confidence: 0.85,
        characteristics: ["Friendly", "Active", "Medium to Large size"],
        similar_pets: [
          { id: 1, name: "Buddy", breed: "Golden Retriever", location: "New York" },
          { id: 2, name: "Luna", breed: "Labrador", location: "California" }
        ]
      };

      // Store search in database using type assertion
      const { error } = await (supabase as any)
        .from('image_searches')
        .insert({
          image_url: previewImage,
          search_results: mockResults
        });

      if (error) {
        console.error('Error storing image search:', error);
      }

      toast({
        title: "Image analyzed successfully!",
        description: `Detected: ${mockResults.breed} (${Math.round(mockResults.confidence * 100)}% confidence)`
      });

      onSearch(mockResults);
    } catch (error) {
      console.error('Error analyzing image:', error);
      toast({
        title: "Analysis failed",
        description: "Could not analyze the image. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCameraCapture = () => {
    // In a real app, you'd implement camera access
    toast({
      title: "Camera feature",
      description: "Camera integration coming soon! Please use file upload for now."
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Search className="h-5 w-5" />
              Picture Search
            </h2>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          {previewImage ? (
            <div className="space-y-4">
              <div className="relative">
                <img 
                  src={previewImage} 
                  alt="Preview" 
                  className="w-full h-48 object-cover rounded-lg"
                />
                {isLoading && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                    <div className="text-white text-center">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                      <p className="text-sm">Analyzing image...</p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setPreviewImage(null)}
                  disabled={isLoading}
                >
                  Try Another
                </Button>
                <Button 
                  className="flex-1"
                  disabled={isLoading}
                  onClick={() => previewImage && handleFileSelect(new File([], 'preview'))}
                >
                  {isLoading ? 'Analyzing...' : 'Search'}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-gray-600 text-sm text-center">
                Take a photo or upload an image to find similar pets, identify breeds, or search our database.
              </p>
              
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  className="flex flex-col items-center gap-2 h-20"
                  onClick={handleCameraCapture}
                >
                  <Camera className="h-6 w-6" />
                  <span className="text-xs">Take Photo</span>
                </Button>
                
                <Button
                  variant="outline"
                  className="flex flex-col items-center gap-2 h-20"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-6 w-6" />
                  <span className="text-xs">Upload Image</span>
                </Button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelect(file);
                }}
              />
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default PictureSearch;
