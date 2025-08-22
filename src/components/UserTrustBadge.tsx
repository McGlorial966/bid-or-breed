import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Shield, CheckCircle, AlertTriangle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

interface UserTrustBadgeProps {
  userId: string;
  showDetails?: boolean;
  className?: string;
}

interface VerificationStatus {
  identity_verified: boolean;
  phone_verified: boolean;
  email_verified: boolean;
  business_verified: boolean;
  trust_score: number;
  verification_level: string;
}

interface UserStats {
  averageRating: number;
  reviewCount: number;
  verification: VerificationStatus | null;
}

const UserTrustBadge = ({ userId, showDetails = false, className = "" }: UserTrustBadgeProps) => {
  const [stats, setStats] = useState<UserStats>({
    averageRating: 0,
    reviewCount: 0,
    verification: null
  });
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();

  useEffect(() => {
    fetchUserStats();
  }, [userId]);

  const fetchUserStats = async () => {
    try {
      const isOwnProfile = user?.id === userId;
      let verification = null;

      if (isOwnProfile) {
        // Users can see their own full verification data
        const { data } = await supabase
          .from('user_verification_status')
          .select('*')
          .eq('user_id', userId)
          .maybeSingle();
        verification = data;
      } else {
        // For other users, only show basic public verification info
        const { data } = await supabase
          .rpc('get_public_verification_info', { user_id_param: userId });
        
        if (data && data.length > 0) {
          verification = {
            verification_level: data[0].verification_level,
            identity_verified: data[0].identity_verified,
            // Set defaults for fields not exposed publicly
            phone_verified: false,
            email_verified: false,
            business_verified: false,
            trust_score: 0
          };
        }
      }

      // Fetch rating data using the functions we created
      const { data: avgRating } = await supabase
        .rpc('get_user_average_rating', { user_id_param: userId });

      const { data: reviewCount } = await supabase
        .rpc('get_user_review_count', { user_id_param: userId });

      setStats({
        averageRating: avgRating || 0,
        reviewCount: reviewCount || 0,
        verification
      });
    } catch (error) {
      console.error('Error fetching user stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        <div className="animate-pulse bg-gray-200 h-4 w-16 rounded"></div>
      </div>
    );
  }

  const getVerificationBadge = () => {
    if (!stats.verification) return null;

    const { verification_level, trust_score, identity_verified } = stats.verification;
    
    if (verification_level === 'premium' || trust_score >= 90) {
      return (
        <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white">
          <Shield className="h-3 w-3 mr-1" />
          Premium Verified
        </Badge>
      );
    }
    
    if (verification_level === 'advanced' || trust_score >= 75) {
      return (
        <Badge className="bg-blue-600 text-white">
          <CheckCircle className="h-3 w-3 mr-1" />
          Advanced Verified
        </Badge>
      );
    }
    
    if (verification_level === 'intermediate' || trust_score >= 50) {
      return (
        <Badge className="bg-green-600 text-white">
          <CheckCircle className="h-3 w-3 mr-1" />
          Verified
        </Badge>
      );
    }
    
    if (identity_verified) {
      return (
        <Badge variant="outline" className="border-green-500 text-green-700">
          <CheckCircle className="h-3 w-3 mr-1" />
          ID Verified
        </Badge>
      );
    }

    return (
      <Badge variant="outline" className="border-gray-400 text-gray-600">
        <AlertTriangle className="h-3 w-3 mr-1" />
        Unverified
      </Badge>
    );
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`h-4 w-4 ${
            i <= fullStars
              ? 'text-yellow-400 fill-current'
              : i === fullStars + 1 && hasHalfStar
              ? 'text-yellow-400 fill-current opacity-50'
              : 'text-gray-300'
          }`}
        />
      );
    }
    return stars;
  };

  if (!showDetails) {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        {stats.averageRating > 0 && (
          <div className="flex items-center space-x-1">
            <div className="flex">
              {renderStars(stats.averageRating)}
            </div>
            <span className="text-sm text-gray-600">
              {stats.averageRating.toFixed(1)} ({stats.reviewCount})
            </span>
          </div>
        )}
        {getVerificationBadge()}
      </div>
    );
  }

  return (
    <Card className={className}>
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-sm">Trust & Verification</h4>
            {getVerificationBadge()}
          </div>

          {/* Rating Summary */}
          {stats.averageRating > 0 ? (
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <div className="flex">
                  {renderStars(stats.averageRating)}
                </div>
                <span className="font-medium">
                  {stats.averageRating.toFixed(1)}
                </span>
                <span className="text-sm text-gray-600">
                  ({stats.reviewCount} review{stats.reviewCount !== 1 ? 's' : ''})
                </span>
              </div>
            </div>
          ) : (
            <div className="text-sm text-gray-600">No reviews yet</div>
          )}

          {/* Verification Details */}
          {stats.verification && (
            <div className="space-y-2">
              <div className="text-xs font-medium text-gray-700 uppercase tracking-wide">
                Verification Status
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className={`flex items-center space-x-1 ${
                  stats.verification.identity_verified ? 'text-green-600' : 'text-gray-400'
                }`}>
                  <CheckCircle className="h-3 w-3" />
                  <span>ID Verified</span>
                </div>
                {/* Only show detailed verification for own profile */}
                {user?.id === userId && (
                  <>
                    <div className={`flex items-center space-x-1 ${
                      stats.verification.email_verified ? 'text-green-600' : 'text-gray-400'
                    }`}>
                      <CheckCircle className="h-3 w-3" />
                      <span>Email Verified</span>
                    </div>
                    <div className={`flex items-center space-x-1 ${
                      stats.verification.phone_verified ? 'text-green-600' : 'text-gray-400'
                    }`}>
                      <CheckCircle className="h-3 w-3" />
                      <span>Phone Verified</span>
                    </div>
                    <div className={`flex items-center space-x-1 ${
                      stats.verification.business_verified ? 'text-green-600' : 'text-gray-400'
                    }`}>
                      <CheckCircle className="h-3 w-3" />
                      <span>Business Verified</span>
                    </div>
                  </>
                )}
              </div>
              
              {/* Only show trust score for own profile */}
              {user?.id === userId && stats.verification.trust_score > 0 && (
                <div className="mt-2">
                  <div className="flex justify-between text-xs">
                    <span>Trust Score</span>
                    <span className="font-medium">{stats.verification.trust_score}/100</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div 
                      className={`h-2 rounded-full ${
                        stats.verification.trust_score >= 75 ? 'bg-green-500' :
                        stats.verification.trust_score >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${stats.verification.trust_score}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default UserTrustBadge;