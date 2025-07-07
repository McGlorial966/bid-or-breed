
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { X, Plus } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface CreateBusinessProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  businessType: 'breeder' | 'bidder';
  onSuccess: () => void;
}

const CreateBusinessProfileModal: React.FC<CreateBusinessProfileModalProps> = ({
  isOpen,
  onClose,
  businessType,
  onSuccess
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    business_name: '',
    business_description: '',
    business_address: '',
    business_phone: '',
    business_email: '',
    website_url: '',
    license_number: '',
    years_in_business: '',
    specializations: [] as string[],
    available_breeds: [] as string[],
    services_offered: [] as string[]
  });

  const [newSpecialization, setNewSpecialization] = useState('');
  const [newBreed, setNewBreed] = useState('');
  const [newService, setNewService] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    
    try {
      const { error } = await supabase
        .from('business_profiles')
        .insert({
          user_id: user.id,
          business_type: businessType,
          business_name: formData.business_name,
          business_description: formData.business_description,
          business_address: formData.business_address,
          business_phone: formData.business_phone,
          business_email: formData.business_email,
          website_url: formData.website_url,
          license_number: formData.license_number,
          years_in_business: formData.years_in_business ? parseInt(formData.years_in_business) : null,
          specializations: formData.specializations,
          available_breeds: formData.available_breeds,
          services_offered: formData.services_offered
        });

      if (error) throw error;

      toast({
        title: "Business Profile Created",
        description: `Your ${businessType} profile has been created successfully!`,
      });

      onSuccess();
      onClose();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create business profile",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const addSpecialization = () => {
    if (newSpecialization.trim() && !formData.specializations.includes(newSpecialization.trim())) {
      setFormData({
        ...formData,
        specializations: [...formData.specializations, newSpecialization.trim()]
      });
      setNewSpecialization('');
    }
  };

  const addBreed = () => {
    if (newBreed.trim() && !formData.available_breeds.includes(newBreed.trim())) {
      setFormData({
        ...formData,
        available_breeds: [...formData.available_breeds, newBreed.trim()]
      });
      setNewBreed('');
    }
  };

  const addService = () => {
    if (newService.trim() && !formData.services_offered.includes(newService.trim())) {
      setFormData({
        ...formData,
        services_offered: [...formData.services_offered, newService.trim()]
      });
      setNewService('');
    }
  };

  const removeItem = (array: string[], item: string, field: string) => {
    setFormData({
      ...formData,
      [field]: array.filter(i => i !== item)
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            Create {businessType === 'breeder' ? 'Breeder' : 'Bidder'} Business Profile
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="business_name">Business Name *</Label>
              <Input
                id="business_name"
                value={formData.business_name}
                onChange={(e) => setFormData({...formData, business_name: e.target.value})}
                required
              />
            </div>
            
            <div>
              <Label htmlFor="business_email">Business Email</Label>
              <Input
                id="business_email"
                type="email"
                value={formData.business_email}
                onChange={(e) => setFormData({...formData, business_email: e.target.value})}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="business_description">Business Description</Label>
            <Textarea
              id="business_description"
              value={formData.business_description}
              onChange={(e) => setFormData({...formData, business_description: e.target.value})}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="business_phone">Business Phone</Label>
              <Input
                id="business_phone"
                value={formData.business_phone}
                onChange={(e) => setFormData({...formData, business_phone: e.target.value})}
              />
            </div>
            
            <div>
              <Label htmlFor="years_in_business">Years in Business</Label>
              <Input
                id="years_in_business"
                type="number"
                value={formData.years_in_business}
                onChange={(e) => setFormData({...formData, years_in_business: e.target.value})}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="business_address">Business Address</Label>
            <Input
              id="business_address"
              value={formData.business_address}
              onChange={(e) => setFormData({...formData, business_address: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="website_url">Website URL</Label>
              <Input
                id="website_url"
                type="url"
                value={formData.website_url}
                onChange={(e) => setFormData({...formData, website_url: e.target.value})}
              />
            </div>
            
            <div>
              <Label htmlFor="license_number">License Number</Label>
              <Input
                id="license_number"
                value={formData.license_number}
                onChange={(e) => setFormData({...formData, license_number: e.target.value})}
              />
            </div>
          </div>

          {/* Specializations */}
          <div>
            <Label>Specializations</Label>
            <div className="flex gap-2 mb-2">
              <Input
                placeholder="Add specialization"
                value={newSpecialization}
                onChange={(e) => setNewSpecialization(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSpecialization())}
              />
              <Button type="button" onClick={addSpecialization} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.specializations.map((spec) => (
                <Badge key={spec} variant="secondary" className="flex items-center gap-1">
                  {spec}
                  <button
                    type="button"
                    onClick={() => removeItem(formData.specializations, spec, 'specializations')}
                    className="ml-1 hover:bg-gray-200 rounded-full p-1"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          {/* Available Breeds */}
          <div>
            <Label>Available Breeds</Label>
            <div className="flex gap-2 mb-2">
              <Input
                placeholder="Add breed"
                value={newBreed}
                onChange={(e) => setNewBreed(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addBreed())}
              />
              <Button type="button" onClick={addBreed} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.available_breeds.map((breed) => (
                <Badge key={breed} variant="secondary" className="flex items-center gap-1">
                  {breed}
                  <button
                    type="button"
                    onClick={() => removeItem(formData.available_breeds, breed, 'available_breeds')}
                    className="ml-1 hover:bg-gray-200 rounded-full p-1"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          {/* Services Offered */}
          <div>
            <Label>Services Offered</Label>
            <div className="flex gap-2 mb-2">
              <Input
                placeholder="Add service"
                value={newService}
                onChange={(e) => setNewService(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addService())}
              />
              <Button type="button" onClick={addService} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.services_offered.map((service) => (
                <Badge key={service} variant="secondary" className="flex items-center gap-1">
                  {service}
                  <button
                    type="button"
                    onClick={() => removeItem(formData.services_offered, service, 'services_offered')}
                    className="ml-1 hover:bg-gray-200 rounded-full p-1"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple"
            >
              {isSubmitting ? 'Creating...' : 'Create Profile'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateBusinessProfileModal;
