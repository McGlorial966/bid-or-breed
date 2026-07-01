import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { X, Plus, Loader2, Trash2, Upload } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  businessType: 'breeder' | 'bidder' | 'company';
  onSuccess: () => void;
  onDeleted?: () => void;
  mode?: 'create' | 'edit';
}

interface FormState {
  business_name: string;
  business_description: string;
  business_address: string;
  business_phone: string;
  business_email: string;
  website_url: string;
  license_number: string;
  years_in_business: string;
  specializations: string[];
  available_breeds: string[];
  services_offered: string[];
  business_logo_url: string;
}

const empty: FormState = {
  business_name: '',
  business_description: '',
  business_address: '',
  business_phone: '',
  business_email: '',
  website_url: '',
  license_number: '',
  years_in_business: '',
  specializations: [],
  available_breeds: [],
  services_offered: [],
  business_logo_url: '',
};

const BusinessProfileModal: React.FC<Props> = ({
  isOpen,
  onClose,
  businessType,
  onSuccess,
  onDeleted,
  mode = 'create',
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [existingId, setExistingId] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [formData, setFormData] = useState<FormState>(empty);

  const [newSpecialization, setNewSpecialization] = useState('');
  const [newBreed, setNewBreed] = useState('');
  const [newService, setNewService] = useState('');

  useEffect(() => {
    if (!isOpen || !user) return;
    (async () => {
      const { data } = await supabase
        .from('business_profiles')
        .select('*')
        .eq('user_id', user.id)
        .eq('business_type', businessType)
        .maybeSingle();
      if (data) {
        setExistingId(data.id);
        setFormData({
          business_name: data.business_name || '',
          business_description: data.business_description || '',
          business_address: data.business_address || '',
          business_phone: data.business_phone || '',
          business_email: data.business_email || '',
          website_url: data.website_url || '',
          license_number: data.license_number || '',
          years_in_business: data.years_in_business?.toString() || '',
          specializations: data.specializations || [],
          available_breeds: data.available_breeds || [],
          services_offered: data.services_offered || [],
          business_logo_url: data.business_logo_url || '',
        });
      } else {
        setExistingId(null);
        setFormData(empty);
      }
    })();
  }, [isOpen, user, businessType]);

  const handleLogoUpload = async (file: File | null) => {
    if (!file || !user) return;
    setUploadingLogo(true);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `${user.id}/business-logo-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('profile-photos').upload(path, file, {
        cacheControl: '3600',
        upsert: true,
      });
      if (error) throw error;
      const { data: pub } = supabase.storage.from('profile-photos').getPublicUrl(path);
      setFormData((f) => ({ ...f, business_logo_url: pub.publicUrl }));
    } catch (e: any) {
      toast({ title: 'Upload failed', description: e.message, variant: 'destructive' });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmitting(true);

    const payload = {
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
      services_offered: formData.services_offered,
      business_logo_url: formData.business_logo_url || null,
      is_active: true,
    };

    try {
      let error;
      if (existingId) {
        ({ error } = await supabase.from('business_profiles').update(payload).eq('id', existingId));
      } else {
        ({ error } = await supabase.from('business_profiles').insert(payload));
      }
      if (error) throw error;

      toast({
        title: existingId ? 'Profile updated' : 'Business profile created',
        description: `Your ${businessType} profile has been saved.`,
      });
      onSuccess();
      onClose();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to save business profile',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!existingId) return;
    try {
      const { error } = await supabase.from('business_profiles').delete().eq('id', existingId);
      if (error) throw error;
      toast({ title: 'Profile deleted' });
      setDeleteOpen(false);
      onDeleted?.();
      onClose();
    } catch (e: any) {
      toast({ title: 'Delete failed', description: e.message, variant: 'destructive' });
    }
  };

  const addItem = (val: string, setter: (v: string) => void, field: keyof FormState) => {
    const v = val.trim();
    if (!v) return;
    const arr = formData[field] as string[];
    if (arr.includes(v)) return;
    setFormData({ ...formData, [field]: [...arr, v] });
    setter('');
  };

  const removeItem = (field: keyof FormState, item: string) => {
    const arr = formData[field] as string[];
    setFormData({ ...formData, [field]: arr.filter((i) => i !== item) });
  };

  const label = businessType === 'breeder' ? 'Breeder' : businessType === 'company' ? 'Company' : 'Bidder';

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {existingId ? `Edit ${label} Business Profile` : `Create ${label} Business Profile`}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Logo */}
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={formData.business_logo_url} />
                <AvatarFallback>{(formData.business_name || label).slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div>
                <Label className="cursor-pointer inline-flex items-center gap-2 border rounded-md px-3 py-2 text-sm hover:bg-muted">
                  {uploadingLogo ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  {uploadingLogo ? 'Uploading' : 'Upload logo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingLogo}
                    onChange={(e) => handleLogoUpload(e.target.files?.[0] || null)}
                  />
                </Label>
                <p className="text-xs text-muted-foreground mt-1">JPG/PNG/WebP, up to 5 MB</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="business_name">Business Name *</Label>
                <Input
                  id="business_name"
                  value={formData.business_name}
                  onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="business_email">Business Email</Label>
                <Input
                  id="business_email"
                  type="email"
                  value={formData.business_email}
                  onChange={(e) => setFormData({ ...formData, business_email: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="business_description">Business Description</Label>
              <Textarea
                id="business_description"
                value={formData.business_description}
                onChange={(e) => setFormData({ ...formData, business_description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="business_phone">Business Phone</Label>
                <Input
                  id="business_phone"
                  value={formData.business_phone}
                  onChange={(e) => setFormData({ ...formData, business_phone: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="years_in_business">Years in Business</Label>
                <Input
                  id="years_in_business"
                  type="number"
                  value={formData.years_in_business}
                  onChange={(e) => setFormData({ ...formData, years_in_business: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="business_address">Business Address</Label>
              <Input
                id="business_address"
                value={formData.business_address}
                onChange={(e) => setFormData({ ...formData, business_address: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="website_url">Website URL</Label>
                <Input
                  id="website_url"
                  type="url"
                  value={formData.website_url}
                  onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="license_number">License Number</Label>
                <Input
                  id="license_number"
                  value={formData.license_number}
                  onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
                />
              </div>
            </div>

            {[
              { label: 'Specializations', field: 'specializations' as const, val: newSpecialization, setter: setNewSpecialization },
              { label: 'Available Breeds', field: 'available_breeds' as const, val: newBreed, setter: setNewBreed },
              { label: 'Services Offered', field: 'services_offered' as const, val: newService, setter: setNewService },
            ].map((section) => (
              <div key={section.field}>
                <Label>{section.label}</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    placeholder={`Add ${section.label.toLowerCase().slice(0, -1)}`}
                    value={section.val}
                    onChange={(e) => section.setter(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addItem(section.val, section.setter, section.field);
                      }
                    }}
                  />
                  <Button
                    type="button"
                    onClick={() => addItem(section.val, section.setter, section.field)}
                    size="sm"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(formData[section.field] as string[]).map((item) => (
                    <Badge key={item} variant="secondary" className="flex items-center gap-1">
                      {item}
                      <button
                        type="button"
                        onClick={() => removeItem(section.field, item)}
                        className="ml-1 hover:bg-gray-200 rounded-full p-1"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            ))}

            <div className="flex justify-between items-center pt-4">
              <div>
                {existingId && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteOpen(true)}
                  >
                    <Trash2 className="h-4 w-4 mr-1" /> Delete Profile
                  </Button>
                )}
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple"
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {existingId ? 'Save Changes' : 'Create Profile'}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete business profile?</AlertDialogTitle>
            <AlertDialogDescription>
              Your business profile will be removed from the Find Breeders section. Your animal
              listings will not be affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default BusinessProfileModal;
