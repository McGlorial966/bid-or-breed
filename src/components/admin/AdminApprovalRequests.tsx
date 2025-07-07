
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, XCircle, Clock, User } from 'lucide-react';

interface ApprovalRequest {
  id: string;
  user_id: string;
  requested_account_type: string;
  justification: string;
  status: string;
  created_at: string;
  user_profile: {
    full_name: string;
    email: string;
  } | null;
}

const AdminApprovalRequests = () => {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [requests, setRequests] = useState<ApprovalRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.account_type === 'admin') {
      fetchApprovalRequests();
    }
  }, [profile]);

  const fetchApprovalRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('admin_approval_requests')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Fetch profile information for each request separately
      const requestsWithProfiles = await Promise.all(
        (data || []).map(async (request) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('full_name, email')
            .eq('id', request.user_id)
            .single();
          
          return {
            ...request,
            user_profile: profileData || null
          };
        })
      );
      
      setRequests(requestsWithProfiles);
    } catch (error: any) {
      console.error('Error fetching approval requests:', error);
      toast({
        title: "Error",
        description: "Failed to fetch approval requests",
        variant: "destructive",
      });
    }
  };

  const handleApproval = async (requestId: string, approve: boolean) => {
    try {
      setIsLoading(true);

      const updateData: any = {
        status: approve ? 'approved' : 'rejected',
        approved_by: profile?.id,
        approved_at: new Date().toISOString(),
      };

      if (!approve && rejectionReason) {
        updateData.rejected_reason = rejectionReason;
      }

      const { error } = await supabase
        .from('admin_approval_requests')
        .update(updateData)
        .eq('id', requestId);

      if (error) throw error;

      if (approve) {
        // Update user's account type
        const request = requests.find(r => r.id === requestId);
        if (request) {
          const { error: profileError } = await supabase
            .from('profiles')
            .update({ account_type: request.requested_account_type })
            .eq('id', request.user_id);

          if (profileError) throw profileError;
        }
      }

      toast({
        title: approve ? "Request Approved" : "Request Rejected",
        description: approve 
          ? "User account has been upgraded" 
          : "Request has been rejected",
      });

      setRejectionReason('');
      setSelectedRequestId(null);
      fetchApprovalRequests();

    } catch (error: any) {
      console.error('Error processing approval:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to process request",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (profile?.account_type !== 'admin') {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="pt-6">
          <p className="text-center text-gray-600">
            Access denied. Admin privileges required.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Admin Approval Requests
        </CardTitle>
      </CardHeader>
      <CardContent>
        {requests.length === 0 ? (
          <p className="text-center text-gray-600 py-8">
            No pending approval requests
          </p>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <Card key={request.id} className="border-l-4 border-l-orange-400">
                <CardContent className="pt-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-semibold">{request.user_profile?.full_name || 'Unknown User'}</h4>
                      <p className="text-sm text-gray-600">{request.user_profile?.email || 'No email'}</p>
                    </div>
                    <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                      <Clock className="w-3 h-3 mr-1" />
                      Pending
                    </Badge>
                  </div>
                  
                  <div className="mb-3">
                    <p className="text-sm font-medium">
                      Requested Account Type: 
                      <span className="ml-1 capitalize text-blue-600">
                        {request.requested_account_type}
                      </span>
                    </p>
                  </div>

                  {request.justification && (
                    <div className="mb-4">
                      <p className="text-sm font-medium mb-1">Justification:</p>
                      <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded">
                        {request.justification}
                      </p>
                    </div>
                  )}

                  {selectedRequestId === request.id && (
                    <div className="mb-4">
                      <Label htmlFor="rejection-reason">Rejection Reason</Label>
                      <Textarea
                        id="rejection-reason"
                        placeholder="Please provide a reason for rejection..."
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                      />
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleApproval(request.id, true)}
                      disabled={isLoading}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Approve
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        if (selectedRequestId === request.id) {
                          handleApproval(request.id, false);
                        } else {
                          setSelectedRequestId(request.id);
                        }
                      }}
                      disabled={isLoading}
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      {selectedRequestId === request.id ? 'Confirm Reject' : 'Reject'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AdminApprovalRequests;
