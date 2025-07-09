import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, Calendar, User, MessageSquare, Flag, CheckCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import ReviewModal from './ReviewModal';
import ComplaintModal from './ComplaintModal';

interface Review {
  id: string;
  reviewer_id: string;
  rating: number;
  review_title: string;
  review_content: string;
  verified_purchase: boolean;
  is_anonymous: boolean;
  breeder_response: string | null;
  breeder_response_date: string | null;
  created_at: string;
  reviewer_name?: string;
}

interface ReviewDisplayProps {
  userId: string;
  userName: string;
  userType?: 'breeder' | 'bidder' | 'general_user';
  showAddReview?: boolean;
  transactionId?: string;
  animalId?: string;
}

const ReviewDisplay = ({ 
  userId, 
  userName, 
  userType = 'general_user',
  showAddReview = false,
  transactionId,
  animalId 
}: ReviewDisplayProps) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showComplaintModal, setShowComplaintModal] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    fetchReviews();
  }, [userId]);

  const fetchReviews = async () => {
    try {
      const { data, error } = await supabase
        .from('ratings_reviews')
        .select('*')
        .eq('reviewed_user_id', userId)
        .eq('admin_approved', true)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Fetch reviewer names separately for non-anonymous reviews
      const reviewsWithNames = await Promise.all(
        data.map(async (review) => {
          if (review.is_anonymous) {
            return { ...review, reviewer_name: 'Anonymous' };
          }
          
          const { data: profileData } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', review.reviewer_id)
            .single();
          
          return {
            ...review,
            reviewer_name: profileData?.full_name || 'Unknown User'
          };
        })
      );

      setReviews(reviewsWithNames);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              rating >= star ? 'text-yellow-400 fill-current' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
    : 0;

  const ratingDistribution = [5, 4, 3, 2, 1].map(rating => {
    const count = reviews.filter(review => review.rating === rating).length;
    const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
    return { rating, count, percentage };
  });

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            <div className="h-8 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Rating Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Reviews & Ratings</span>
            <div className="flex items-center space-x-2">
              {user && user.id !== userId && showAddReview && (
                <Button 
                  onClick={() => setShowReviewModal(true)}
                  size="sm"
                >
                  Write Review
                </Button>
              )}
              {user && user.id !== userId && (
                <Button 
                  onClick={() => setShowComplaintModal(true)}
                  variant="outline"
                  size="sm"
                >
                  <Flag className="h-4 w-4 mr-2" />
                  Report Issue
                </Button>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Average Rating */}
              <div className="text-center">
                <div className="text-4xl font-bold text-gray-900 mb-2">
                  {averageRating.toFixed(1)}
                </div>
                {renderStars(Math.round(averageRating))}
                <div className="text-sm text-gray-600 mt-2">
                  Based on {reviews.length} review{reviews.length !== 1 ? 's' : ''}
                </div>
              </div>

              {/* Rating Distribution */}
              <div className="space-y-2">
                {ratingDistribution.map(({ rating, count, percentage }) => (
                  <div key={rating} className="flex items-center space-x-3">
                    <div className="flex items-center space-x-1 w-16">
                      <span className="text-sm">{rating}</span>
                      <Star className="h-3 w-3 text-yellow-400 fill-current" />
                    </div>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-yellow-400 h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600 w-8">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No reviews yet</p>
              <p className="text-sm mt-1">Be the first to review {userName}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Individual Reviews */}
      {reviews.length > 0 && (
        <div className="space-y-4">
          {reviews.map((review) => (
            <Card key={review.id}>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {/* Review Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-gray-600" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{review.reviewer_name}</span>
                          {review.verified_purchase && (
                            <Badge variant="outline" className="text-green-600 border-green-600">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Verified Purchase
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center space-x-2 mt-1">
                          {renderStars(review.rating)}
                          <span className="text-sm text-gray-500">
                            <Calendar className="h-3 w-3 inline mr-1" />
                            {new Date(review.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Review Content */}
                  <div>
                    <h4 className="font-medium mb-2">{review.review_title}</h4>
                    <p className="text-gray-700 leading-relaxed">{review.review_content}</p>
                  </div>

                  {/* Breeder Response */}
                  {review.breeder_response && (
                    <div className="bg-gray-50 rounded-lg p-4 mt-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <Badge variant="outline">Response from {userName}</Badge>
                        <span className="text-xs text-gray-500">
                          {new Date(review.breeder_response_date!).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">{review.breeder_response}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modals */}
      <ReviewModal
        reviewedUserId={userId}
        reviewedUserName={userName}
        transactionId={transactionId}
        animalId={animalId}
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        onReviewSubmitted={fetchReviews}
      />

      <ComplaintModal
        respondentId={userId}
        respondentName={userName}
        transactionId={transactionId}
        animalId={animalId}
        isOpen={showComplaintModal}
        onClose={() => setShowComplaintModal(false)}
        onComplaintSubmitted={() => {}}
      />
    </div>
  );
};

export default ReviewDisplay;