import React, { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  MessageSquare, 
  AlertTriangle, 
  Star, 
  CheckCircle, 
  X, 
  Flag,
  User,
  Calendar,
  Eye
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Review {
  id: string;
  reviewer_id: string;
  reviewed_user_id: string;
  rating: number;
  review_title: string;
  review_content: string;
  admin_approved: boolean;
  flagged_inappropriate: boolean;
  created_at: string;
  reviewer_name?: string;
  reviewed_user_name?: string;
}

interface Complaint {
  id: string;
  complainant_id: string;
  respondent_id: string;
  complaint_type: string;
  priority_level: string;
  subject: string;
  description: string;
  status: string;
  created_at: string;
  complainant_name?: string;
  respondent_name?: string;
}

const AdminTrustCenter = () => {
  const [pendingReviews, setPendingReviews] = useState<Review[]>([]);
  const [activeComplaints, setActiveComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch pending reviews
      const { data: reviewsData, error: reviewsError } = await supabase
        .from('ratings_reviews')
        .select('*')
        .eq('admin_approved', false)
        .order('created_at', { ascending: false });

      if (reviewsError) throw reviewsError;

      // Fetch user names for reviews
      const reviewsWithNames = await Promise.all(
        (reviewsData || []).map(async (review) => {
          const [reviewerData, reviewedData] = await Promise.all([
            supabase.from('profiles').select('full_name').eq('id', review.reviewer_id).single(),
            supabase.from('profiles').select('full_name').eq('id', review.reviewed_user_id).single()
          ]);

          return {
            ...review,
            reviewer_name: reviewerData.data?.full_name || 'Unknown',
            reviewed_user_name: reviewedData.data?.full_name || 'Unknown'
          };
        })
      );

      setPendingReviews(reviewsWithNames);

      // Fetch active complaints
      const { data: complaintsData, error: complaintsError } = await supabase
        .from('complaints')
        .select('*')
        .in('status', ['open', 'investigating'])
        .order('created_at', { ascending: false });

      if (complaintsError) throw complaintsError;

      // Fetch user names for complaints
      const complaintsWithNames = await Promise.all(
        (complaintsData || []).map(async (complaint) => {
          const [complainantData, respondentData] = await Promise.all([
            supabase.from('profiles').select('full_name').eq('id', complaint.complainant_id).single(),
            supabase.from('profiles').select('full_name').eq('id', complaint.respondent_id).single()
          ]);

          return {
            ...complaint,
            complainant_name: complainantData.data?.full_name || 'Unknown',
            respondent_name: respondentData.data?.full_name || 'Unknown'
          };
        })
      );

      setActiveComplaints(complaintsWithNames);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load trust center data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const approveReview = async (reviewId: string) => {
    try {
      const { error } = await supabase
        .from('ratings_reviews')
        .update({ admin_approved: true })
        .eq('id', reviewId);

      if (error) throw error;

      toast({
        title: "Review Approved",
        description: "The review has been approved and is now visible."
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to approve review",
        variant: "destructive"
      });
    }
  };

  const rejectReview = async (reviewId: string) => {
    try {
      const { error } = await supabase
        .from('ratings_reviews')
        .delete()
        .eq('id', reviewId);

      if (error) throw error;

      toast({
        title: "Review Rejected",
        description: "The review has been rejected and removed."
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to reject review",
        variant: "destructive"
      });
    }
  };

  const updateComplaintStatus = async (complaintId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('complaints')
        .update({ status })
        .eq('id', complaintId);

      if (error) throw error;

      toast({
        title: "Complaint Updated",
        description: `Complaint status updated to ${status}`
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update complaint",
        variant: "destructive"
      });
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

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="space-y-6">
          <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-64 bg-gray-200 rounded animate-pulse"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Trust & Safety Center</h1>
          <p className="text-slate-600 mt-2">Manage reviews, complaints, and user verification</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Pending Reviews</p>
                  <p className="text-2xl font-bold">{pendingReviews.length}</p>
                </div>
                <MessageSquare className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Active Complaints</p>
                  <p className="text-2xl font-bold">{activeComplaints.length}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Urgent Issues</p>
                  <p className="text-2xl font-bold">
                    {activeComplaints.filter(c => c.priority_level === 'urgent').length}
                  </p>
                </div>
                <Flag className="h-8 w-8 text-red-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">High Priority</p>
                  <p className="text-2xl font-bold">
                    {activeComplaints.filter(c => c.priority_level === 'high').length}
                  </p>
                </div>
                <Eye className="h-8 w-8 text-amber-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="reviews" className="space-y-6">
          <TabsList>
            <TabsTrigger value="reviews">Pending Reviews</TabsTrigger>
            <TabsTrigger value="complaints">Active Complaints</TabsTrigger>
          </TabsList>

          <TabsContent value="reviews">
            <Card>
              <CardHeader>
                <CardTitle>Reviews Awaiting Approval</CardTitle>
              </CardHeader>
              <CardContent>
                {pendingReviews.length === 0 ? (
                  <div className="text-center py-8 text-slate-500">
                    <MessageSquare className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                    <p>No pending reviews</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingReviews.map((review) => (
                      <div key={review.id} className="border rounded-lg p-4 space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center space-x-3">
                              <div className="flex items-center space-x-2">
                                {renderStars(review.rating)}
                                <span className="font-medium">{review.rating}/5</span>
                              </div>
                              {review.flagged_inappropriate && (
                                <Badge className="bg-red-100 text-red-800">
                                  <Flag className="h-3 w-3 mr-1" />
                                  Flagged
                                </Badge>
                              )}
                            </div>
                            <h4 className="font-medium">{review.review_title}</h4>
                            <p className="text-sm text-slate-600">{review.review_content}</p>
                            <div className="flex items-center space-x-4 text-xs text-slate-500">
                              <span>
                                <User className="h-3 w-3 inline mr-1" />
                                {review.reviewer_name} → {review.reviewed_user_name}
                              </span>
                              <span>
                                <Calendar className="h-3 w-3 inline mr-1" />
                                {new Date(review.created_at).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              onClick={() => approveReview(review.id)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => rejectReview(review.id)}
                            >
                              <X className="h-4 w-4 mr-1" />
                              Reject
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="complaints">
            <Card>
              <CardHeader>
                <CardTitle>Active Complaints</CardTitle>
              </CardHeader>
              <CardContent>
                {activeComplaints.length === 0 ? (
                  <div className="text-center py-8 text-slate-500">
                    <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                    <p>No active complaints</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeComplaints.map((complaint) => (
                      <div key={complaint.id} className="border rounded-lg p-4 space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2 flex-1">
                            <div className="flex items-center space-x-2">
                              <Badge className={getPriorityColor(complaint.priority_level)}>
                                {complaint.priority_level.toUpperCase()}
                              </Badge>
                              <Badge variant="outline">
                                {complaint.complaint_type.replace('_', ' ').toUpperCase()}
                              </Badge>
                              <Badge variant="outline" className="capitalize">
                                {complaint.status}
                              </Badge>
                            </div>
                            <h4 className="font-medium">{complaint.subject}</h4>
                            <p className="text-sm text-slate-600 max-w-2xl">{complaint.description}</p>
                            <div className="flex items-center space-x-4 text-xs text-slate-500">
                              <span>
                                <User className="h-3 w-3 inline mr-1" />
                                {complaint.complainant_name} vs {complaint.respondent_name}
                              </span>
                              <span>
                                <Calendar className="h-3 w-3 inline mr-1" />
                                {new Date(complaint.created_at).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-col space-y-2">
                            {complaint.status === 'open' && (
                              <Button
                                size="sm"
                                onClick={() => updateComplaintStatus(complaint.id, 'investigating')}
                              >
                                Start Investigation
                              </Button>
                            )}
                            {complaint.status === 'investigating' && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => updateComplaintStatus(complaint.id, 'resolved')}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  Mark Resolved
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => updateComplaintStatus(complaint.id, 'escalated')}
                                >
                                  Escalate
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default AdminTrustCenter;