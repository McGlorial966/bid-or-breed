import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MessageCircle, User, Building, Star, MapPin, Phone, Mail, Globe } from 'lucide-react';

interface ProfileData {
  id: string;
  full_name?: string | null;
  email?: string;
  profile_image_url?: string | null;
  account_type?: string;
  bio?: string | null;
  user_id?: string;
  // Business profile fields
  business_name?: string;
  business_description?: string;
  business_address?: string;
  business_phone?: string;
  business_email?: string;
  website_url?: string;
  specializations?: string[];
  available_breeds?: string[];
  years_in_business?: number;
}

interface ProfilePreviewProps {
  isOpen: boolean;
  onClose: () => void;
  profile: ProfileData | null;
  onMessage?: () => void;
  showBusinessInfo?: boolean;
}

const ProfilePreview: React.FC<ProfilePreviewProps> = ({
  isOpen,
  onClose,
  profile,
  onMessage,
  showBusinessInfo = false
}) => {
  if (!profile) return null;

  const getAccountTypeIcon = (accountType: string) => {
    switch (accountType) {
      case 'breeder':
        return <Building className="w-3 h-3" />;
      case 'bidder':
        return <Star className="w-3 h-3" />;
      default:
        return <User className="w-3 h-3" />;
    }
  };

  const getAccountTypeBadge = (accountType: string) => {
    const variants: Record<string, string> = {
      breeder: 'bg-green-100 text-green-800 border-green-200',
      bidder: 'bg-blue-100 text-blue-800 border-blue-200',
      general_user: 'bg-gray-100 text-gray-800 border-gray-200',
      admin: 'bg-purple-100 text-purple-800 border-purple-200'
    };

    return (
      <Badge variant="outline" className={variants[accountType] || variants.general_user}>
        {getAccountTypeIcon(accountType)}
        <span className="ml-1 capitalize">{accountType.replace('_', ' ')}</span>
      </Badge>
    );
  };

  const displayName = showBusinessInfo && profile.business_name 
    ? profile.business_name 
    : profile.full_name || 'Anonymous User';

  const displayDescription = showBusinessInfo && profile.business_description
    ? profile.business_description
    : profile.bio;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Profile Preview</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Profile Header */}
          <div className="flex items-center space-x-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={profile.profile_image_url || undefined} />
              <AvatarFallback>
                {displayName?.charAt(0).toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h3 className="font-semibold text-lg">{displayName}</h3>
              <p className="text-sm text-muted-foreground">{profile.email}</p>
              {profile.account_type && getAccountTypeBadge(profile.account_type)}
            </div>
          </div>

          {/* Description */}
          {displayDescription && (
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">{displayDescription}</p>
              </CardContent>
            </Card>
          )}

          {/* Business Information */}
          {showBusinessInfo && profile.account_type === 'breeder' && (
            <Card>
              <CardContent className="p-4 space-y-3">
                <h4 className="font-medium">Business Information</h4>
                
                {profile.business_address && (
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span>{profile.business_address}</span>
                  </div>
                )}
                
                {profile.business_phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>{profile.business_phone}</span>
                  </div>
                )}
                
                {profile.business_email && (
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span>{profile.business_email}</span>
                  </div>
                )}
                
                {profile.website_url && (
                  <div className="flex items-center gap-2 text-sm">
                    <Globe className="w-4 h-4 text-muted-foreground" />
                    <a 
                      href={profile.website_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {profile.website_url}
                    </a>
                  </div>
                )}
                
                {profile.years_in_business && (
                  <div className="text-sm">
                    <span className="font-medium">Experience: </span>
                    <span>{profile.years_in_business} years</span>
                  </div>
                )}
                
                {profile.available_breeds && profile.available_breeds.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Available Breeds:</p>
                    <div className="flex flex-wrap gap-1">
                      {profile.available_breeds.slice(0, 3).map((breed, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {breed}
                        </Badge>
                      ))}
                      {profile.available_breeds.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{profile.available_breeds.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
                
                {profile.specializations && profile.specializations.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Specializations:</p>
                    <div className="flex flex-wrap gap-1">
                      {profile.specializations.slice(0, 3).map((spec, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {spec}
                        </Badge>
                      ))}
                      {profile.specializations.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{profile.specializations.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            {onMessage && (
              <Button onClick={onMessage} className="flex-1">
                <MessageCircle className="w-4 h-4 mr-2" />
                Message
              </Button>
            )}
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProfilePreview;