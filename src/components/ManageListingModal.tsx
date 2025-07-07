
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Eye, MessageSquare, Calendar, Edit, DollarSign } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface ManageListingModalProps {
  isOpen: boolean;
  onClose: () => void;
  animalId: string;
}

interface AnimalData {
  id: string;
  name: string;
  breed: string;
  species: string;
  price: number;
  views_count: number;
  status: string;
  created_at: string;
}

interface InquiryData {
  id: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
  profiles: {
    full_name: string;
    email: string;
  } | null;
}

interface AppointmentData {
  id: string;
  scheduled_date: string;
  status: string;
  duration_minutes: number;
  profiles: {
    full_name: string;
    email: string;
  } | null;
}

const ManageListingModal: React.FC<ManageListingModalProps> = ({ isOpen, onClose, animalId }) => {
  const { user } = useAuth();
  const [animal, setAnimal] = useState<AnimalData | null>(null);
  const [inquiries, setInquiries] = useState<InquiryData[]>([]);
  const [appointments, setAppointments] = useState<AppointmentData[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && isOpen && animalId) {
      fetchAnimalData();
      fetchInquiries();
      fetchAppointments();
    }
  }, [user, isOpen, animalId]);

  const fetchAnimalData = async () => {
    try {
      const { data, error } = await supabase
        .from('animals')
        .select('*')
        .eq('id', animalId)
        .single();

      if (error) throw error;
      setAnimal(data);
    } catch (error) {
      console.error('Error fetching animal data:', error);
    }
  };

  const fetchInquiries = async () => {
    try {
      // First get inquiries
      const { data: inquiriesData, error: inquiriesError } = await supabase
        .from('inquiries')
        .select('*')
        .eq('animal_id', animalId)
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
    }
  };

  const fetchAppointments = async () => {
    try {
      // First get appointments
      const { data: appointmentsData, error: appointmentsError } = await supabase
        .from('appointments')
        .select('*')
        .eq('animal_id', animalId)
        .order('scheduled_date', { ascending: true });

      if (appointmentsError) throw appointmentsError;

      // Then get profile data for each appointment
      const enrichedAppointments = await Promise.all(
        (appointmentsData || []).map(async (appointment) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('full_name, email')
            .eq('id', appointment.visitor_id)
            .single();

          return {
            ...appointment,
            profiles: profileData
          };
        })
      );

      setAppointments(enrichedAppointments);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      setAppointments([]);
    }
  };

  if (!animal) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent>
          <div className="text-center py-8">Loading...</div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit className="h-5 w-5" />
            Manage {animal.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Overview Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Eye className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="text-sm text-gray-600">Views</p>
                    <p className="text-2xl font-bold">{animal.views_count}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-sm text-gray-600">Inquiries</p>
                    <p className="text-2xl font-bold">{inquiries.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-purple-600" />
                  <div>
                    <p className="text-sm text-gray-600">Visits</p>
                    <p className="text-2xl font-bold">{appointments.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-orange-600" />
                  <div>
                    <p className="text-sm text-gray-600">Price</p>
                    <p className="text-2xl font-bold">R{animal.price}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Tabs */}
          <Tabs defaultValue="inquiries" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="inquiries">Inquiries ({inquiries.length})</TabsTrigger>
              <TabsTrigger value="appointments">Appointments ({appointments.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="inquiries" className="space-y-4 mt-6">
              {inquiries.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No inquiries yet</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {inquiries.map((inquiry) => (
                    <Card key={inquiry.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold">{inquiry.subject}</h4>
                          <Badge 
                            variant={inquiry.status === 'responded' ? 'default' : 'secondary'}
                          >
                            {inquiry.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          From: {inquiry.profiles?.full_name || 'Unknown'} ({inquiry.profiles?.email || 'No email'})
                        </p>
                        <p className="text-gray-700">{inquiry.message}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="appointments" className="space-y-4 mt-6">
              {appointments.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No appointments scheduled</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {appointments.map((appointment) => (
                    <Card key={appointment.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold">
                            {new Date(appointment.scheduled_date).toLocaleDateString()} at{' '}
                            {new Date(appointment.scheduled_date).toLocaleTimeString()}
                          </h4>
                          <Badge 
                            variant={appointment.status === 'confirmed' ? 'default' : 'secondary'}
                          >
                            {appointment.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">
                          With: {appointment.profiles?.full_name || 'Unknown'} ({appointment.profiles?.email || 'No email'})
                        </p>
                        <p className="text-sm text-gray-500">
                          Duration: {appointment.duration_minutes} minutes
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ManageListingModal;
