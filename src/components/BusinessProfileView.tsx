import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Building, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  Heart,
  MessageCircle,
  Star,
  Clock,
  Users,
  Calendar
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface BusinessProfileViewProps {
  businessId: string;
  onClose?: () => void;
  onMessage?: (userId: string) => void;
}

interface BusinessProfile {
  id: string;
  user_id: string;
  business_name: string;
  business_type: string;
  business_description: string | null;
  business_address: string | null;
  business_phone: string | null;
  business_email: string | null;
  website_url: string | null;
  business_logo_url: string | null;
  business_images: string[] | null;
  specializations: string[] | null;
  available_breeds: string[] | null;
  license_number: string | null;
  services_offered: string[] | null;
  years_in_business: number | null;
  operating_hours: any;
  social_media_links: any;
  created_at: string;
  is_active: boolean;
  user_profile: {
    full_name: string | null;
    profile_image_url: string | null;
    email: string;
  };
  followers_count: number | null;
  average_rating: number;
  reviews_count: number;
}

const BusinessProfileView: React.FC<BusinessProfileViewProps> = ({ businessId, onClose, onMessage }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    fetchBusinessProfile();
  }, [businessId]);

  const fetchBusinessProfile = async () => {
    try {
      setIsLoading(true);
      
      let businessData;
      
      // If user owns this business, get full data; otherwise use secure public function
      if (user) {
        // First check if user owns this business
        const { data: ownershipCheck } = await supabase
          .from('business_profiles')
          .select('user_id')
          .eq('id', businessId)
          .single();
        
        if (ownershipCheck?.user_id === user.id) {
          // User owns this business, get full data
          const { data, error } = await supabase
            .from('business_profiles')
            .select('*')
            .eq('id', businessId)
            .single();
          
          if (error) throw error;
          businessData = data;
        } else {
          // Use secure function for public data
          const { data, error } = await supabase
            .rpc('get_public_business_info', { business_id_param: businessId })
            .single();
          
          if (error) throw error;
          businessData = data;
        }
      } else {
        // Not authenticated, use secure function
        const { data, error } = await supabase
          .rpc('get_public_business_info', { business_id_param: businessId })
          .single();
        
        if (error) throw error;
        businessData = data;
      }

      // Only the account owner can read the full follower total.
      let followersCount: number | null = null;
      if (user?.id === businessData.user_id) {
        const { count } = await supabase
          .from('user_follows')
          .select('id', { count: 'exact', head: true })
          .eq('following_id', businessData.user_id);
        followersCount = count || 0;
      }

      // Get public profile info for the business owner
      const { data: userProfile, error: userError } = await supabase
        .rpc('get_public_profile_info', { user_id_param: businessData.user_id })
        .single();

      const enrichedBusinessData = {
        ...businessData,
        user_profile: userProfile || { full_name: null, profile_image_url: null, id: businessData.user_id },
        followers_count: followersCount || 0,
        average_rating: 4.8,
        reviews_count: 24
      };

      setBusinessProfile(enrichedBusinessData);

      // Check if current user is following this business owner
      if (user && user.id !== businessData.user_id) {
        const { data: followData } = await supabase
          .from('user_follows')
          .select('id')
          .eq('follower_id', user.id)
          .eq('following_id', businessData.user_id)
          .single();
        setIsFollowing(!!followData);
      }
    } catch (error) {
      console.error('Error fetching business profile:', error);
      toast({
        title: "Error",
        description: "Failed to load business profile",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!user || !businessProfile || user.id === businessProfile.user_id) return;

    try {
      if (isFollowing) {
        const { error } = await supabase
          .from('user_follows')
          .delete()
          .eq('follower_id', user.id)
          .eq('following_id', businessProfile.user_id);

        if (error) throw error;
        setIsFollowing(false);
        setBusinessProfile(prev => prev ? {
          ...prev,
          followers_count: prev.followers_count === null ? null : prev.followers_count - 1,
        } : null);
      } else {
        const { error } = await supabase
          .from('user_follows')
          .insert({
            follower_id: user.id,
            following_id: businessProfile.user_id
          });

        if (error) throw error;
        setIsFollowing(true);
        setBusinessProfile(prev => prev ? {
          ...prev,
          followers_count: prev.followers_count === null ? null : prev.followers_count + 1,
        } : null);
      }
    } catch (error) {
      console.error('Error updating follow status:', error);
      toast({
        title: "Error",
        description: "Failed to update follow status",
        variant: "destructive",
      });
    }
  };

  const formatBusinessType = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  const formatJoinDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long' 
    });
  };

  const renderRating = (rating: number) => {
    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
        <span className="text-sm font-medium ml-1">{rating}</span>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-bidbreed-purple"></div>
      </div>
    );
  }

  if (!businessProfile) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-500">Business profile not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      {/* Business Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
            <div className="relative">
              <Avatar className="h-24 w-24">
                <AvatarImage src={businessProfile.business_logo_url || '/placeholder.svg'} />
                <AvatarFallback className="text-2xl">
                  <Building className="h-12 w-12" />
                </AvatarFallback>
              </Avatar>
            </div>

            <div className="flex-1 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold">{businessProfile.business_name}</h1>
                  <Badge className="mt-1 bg-blue-100 text-blue-800">
                    {formatBusinessType(businessProfile.business_type)}
                  </Badge>
                  <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      {renderRating(businessProfile.average_rating)}
                      <span>({businessProfile.reviews_count} reviews)</span>
                    </div>
                    {businessProfile.followers_count !== null && (
                      <div className="flex items-center space-x-1">
                        <Users className="h-4 w-4" />
                        <span>{businessProfile.followers_count} followers</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 mt-2 sm:mt-0">
                  {user && user.id !== businessProfile.user_id && (
                    <>
                      <Button
                        onClick={handleFollow}
                        variant={isFollowing ? "outline" : "default"}
                        size="sm"
                        className="flex items-center space-x-2"
                      >
                        <Heart className={`h-4 w-4 ${isFollowing ? 'fill-current' : ''}`} />
                        <span>{isFollowing ? 'Following' : 'Follow'}</span>
                      </Button>
                      
                      {onMessage && (
                        <Button
                          onClick={() => onMessage(businessProfile.user_id)}
                          variant="outline"
                          size="sm"
                          className="flex items-center space-x-2"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span>Message</span>
                        </Button>
                      )}
                    </>
                  )}
                  
                  {onClose && (
                    <Button onClick={onClose} variant="ghost" size="sm">
                      ×
                    </Button>
                  )}
                </div>
              </div>

              {businessProfile.business_description && (
                <p className="text-gray-700">{businessProfile.business_description}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Business Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5" />
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {businessProfile.business_address && (
              <div className="flex items-center space-x-3">
                <MapPin className="h-4 w-4 text-gray-500" />
                <span>{businessProfile.business_address}</span>
              </div>
            )}
            
            {businessProfile.business_phone && (
              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-gray-500" />
                <span>{businessProfile.business_phone}</span>
              </div>
            )}
            
            {businessProfile.business_email && (
              <div className="flex items-center space-x-3">
                <Mail className="h-4 w-4 text-gray-500" />
                <span>{businessProfile.business_email}</span>
              </div>
            )}
            
            {businessProfile.website_url && (
              <div className="flex items-center space-x-3">
                <Globe className="h-4 w-4 text-gray-500" />
                <a 
                  href={businessProfile.website_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Visit Website
                </a>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Business Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Business Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {businessProfile.years_in_business && (
              <div>
                <label className="text-sm font-medium text-gray-700">Years in Business</label>
                <p className="text-gray-900">{businessProfile.years_in_business} years</p>
              </div>
            )}
            
            {businessProfile.license_number && (
              <div>
                <label className="text-sm font-medium text-gray-700">License Number</label>
                <p className="text-gray-900">{businessProfile.license_number}</p>
              </div>
            )}
            
            <div>
              <label className="text-sm font-medium text-gray-700">Member Since</label>
              <div className="flex items-center space-x-1">
                <Calendar className="h-4 w-4 text-gray-500" />
                <span>{formatJoinDate(businessProfile.created_at)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Specializations & Services */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {businessProfile.specializations && businessProfile.specializations.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Specializations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {businessProfile.specializations.map((spec, index) => (
                  <Badge key={index} variant="secondary">
                    {spec}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {businessProfile.available_breeds && businessProfile.available_breeds.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Available Breeds</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {businessProfile.available_breeds.map((breed, index) => (
                  <Badge key={index} variant="outline">
                    {breed}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {businessProfile.services_offered && businessProfile.services_offered.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Services Offered</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {businessProfile.services_offered.map((service, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-bidbreed-purple rounded-full"></div>
                  <span>{service}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Business Images */}
      {businessProfile.business_images && businessProfile.business_images.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Gallery</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {businessProfile.business_images.map((image, index) => (
                <div key={index} className="aspect-square rounded-lg overflow-hidden">
                  <img 
                    src={image} 
                    alt={`${businessProfile.business_name} gallery ${index + 1}`}
                    className="w-full h-full object-cover hover:scale-105 transition-transform"
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default BusinessProfileView;