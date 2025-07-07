
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { MessageSquare, User, Calendar, Send } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

interface InquiriesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Inquiry {
  id: string;
  animal_id: string;
  buyer_id: string;
  subject: string;
  message: string;
  status: string;
  response: string | null;
  responded_at: string | null;
  created_at: string;
  animals: {
    name: string;
    breed: string;
  } | null;
  profiles: {
    full_name: string;
    email: string;
  } | null;
}

const InquiriesModal: React.FC<InquiriesModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(false);
  const [responses, setResponses] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (user && isOpen) {
      fetchInquiries();
    }
  }, [user, isOpen]);

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      // First get inquiries
      const { data: inquiriesData, error: inquiriesError } = await supabase
        .from('inquiries')
        .select(`
          *,
          animals (name, breed)
        `)
        .eq('breeder_id', user?.id)
        .order('created_at', { ascending: false });

      if (inquiriesError) throw inquiriesError;

      // Then get profile data for each inquiry
      const enrichedInquiries = await Promise.all(
        (inquiriesData || []).map(async (inquiry) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('full_name, email')
            .eq('id', inquiry.buyer_id)
            .single();

          return {
            ...inquiry,
            profiles: profileData
          };
        })
      );

      setInquiries(enrichedInquiries);
    } catch (error) {
      console.error('Error fetching inquiries:', error);
      setInquiries([]);
    } finally {
      setLoading(false);
    }
  };

  const handleResponse = async (inquiryId: string) => {
    const responseText = responses[inquiryId];
    if (!responseText?.trim()) return;

    try {
      const { error } = await supabase
        .from('inquiries')
        .update({
          response: responseText,
          status: 'responded',
          responded_at: new Date().toISOString()
        })
        .eq('id', inquiryId);

      if (error) throw error;

      // Clear the response text
      setResponses(prev => ({ ...prev, [inquiryId]: '' }));
      
      // Refresh inquiries
      fetchInquiries();
      
      toast({
        title: "Response sent",
        description: "Your response has been sent to the buyer.",
      });
    } catch (error) {
      console.error('Error sending response:', error);
      toast({
        title: "Error",
        description: "Failed to send response. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-orange-100 text-orange-800';
      case 'responded': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Inquiries Management
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-8">Loading inquiries...</div>
          ) : inquiries.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No inquiries received yet</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {inquiries.map((inquiry) => (
                <Card key={inquiry.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{inquiry.subject}</CardTitle>
                      <Badge className={getStatusColor(inquiry.status)}>
                        {inquiry.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        {inquiry.profiles?.full_name || 'Unknown'}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {format(new Date(inquiry.created_at), 'MMM dd, yyyy')}
                      </div>
                      <span>• {inquiry.animals?.name} ({inquiry.animals?.breed})</span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="font-medium text-gray-700 mb-2">Message:</p>
                      <p className="text-gray-600 bg-gray-50 p-3 rounded-lg">{inquiry.message}</p>
                    </div>

                    {inquiry.response && (
                      <div>
                        <p className="font-medium text-gray-700 mb-2">Your Response:</p>
                        <p className="text-gray-600 bg-blue-50 p-3 rounded-lg">{inquiry.response}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          Sent on {format(new Date(inquiry.responded_at!), 'MMM dd, yyyy at HH:mm')}
                        </p>
                      </div>
                    )}

                    {inquiry.status === 'open' && (
                      <div className="space-y-3">
                        <Textarea
                          placeholder="Type your response here..."
                          value={responses[inquiry.id] || ''}
                          onChange={(e) => setResponses(prev => ({ 
                            ...prev, 
                            [inquiry.id]: e.target.value 
                          }))}
                          rows={4}
                        />
                        <Button
                          onClick={() => handleResponse(inquiry.id)}
                          disabled={!responses[inquiry.id]?.trim()}
                          className="w-full"
                        >
                          <Send className="h-4 w-4 mr-2" />
                          Send Response
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default InquiriesModal;
