
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, User, MapPin } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

interface ScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Appointment {
  id: string;
  animal_id: string;
  visitor_id: string;
  scheduled_date: string;
  duration_minutes: number;
  status: string;
  notes: string;
  visitor_notes: string;
  breeder_notes: string;
  animals: {
    name: string;
    breed: string;
  } | null;
  profiles: {
    full_name: string;
    email: string;
  } | null;
}

const ScheduleModal: React.FC<ScheduleModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && isOpen) {
      fetchAppointments();
    }
  }, [user, isOpen]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      // First get appointments
      const { data: appointmentsData, error: appointmentsError } = await (supabase as any)
        .from('appointments')
        .select(`
          *,
          animals (name, breed)
        `)
        .eq('breeder_id', user?.id)
        .order('scheduled_date', { ascending: true });

      if (appointmentsError) throw appointmentsError;

      // Then get profile data for each appointment
      const enrichedAppointments = await Promise.all(
        (appointmentsData || []).map(async (appointment: any) => {
          const { data: profileData } = await (supabase as any)
            .from('profiles')
            .select('full_name, email')
            .eq('id', appointment.visitor_id)
            .single();

          return {
            ...appointment,
            visitor_notes: appointment.visitor_notes || '',
            breeder_notes: appointment.breeder_notes || '',
            profiles: profileData
          };
        })
      );

      setAppointments(enrichedAppointments as Appointment[]);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (appointmentId: string, status: string) => {
    try {
      const { error } = await (supabase as any)
        .from('appointments')
        .update({ status })
        .eq('id', appointmentId);

      if (error) throw error;
      
      // Refresh appointments
      fetchAppointments();
    } catch (error) {
      console.error('Error updating appointment:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Schedule Management
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-8">Loading appointments...</div>
          ) : appointments.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No appointments scheduled</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {appointments.map((appointment) => (
                  <Card key={appointment.id}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{appointment.animals?.name}</CardTitle>
                        <Badge className={getStatusColor(appointment.status)}>
                          {appointment.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <User className="h-4 w-4 text-gray-500" />
                        <span>{appointment.profiles?.full_name || 'Unknown'}</span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span>{format(new Date(appointment.scheduled_date), 'MMM dd, yyyy')}</span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <span>
                          {format(new Date(appointment.scheduled_date), 'HH:mm')} 
                          ({appointment.duration_minutes} min)
                        </span>
                      </div>

                      {appointment.visitor_notes && (
                        <div className="text-sm">
                          <p className="font-medium text-gray-700">Visitor Notes:</p>
                          <p className="text-gray-600">{appointment.visitor_notes}</p>
                        </div>
                      )}

                      <div className="flex gap-2 pt-2">
                        {appointment.status === 'scheduled' && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => updateAppointmentStatus(appointment.id, 'confirmed')}
                              className="flex-1"
                            >
                              Confirm
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateAppointmentStatus(appointment.id, 'cancelled')}
                              className="flex-1"
                            >
                              Cancel
                            </Button>
                          </>
                        )}
                        {appointment.status === 'confirmed' && (
                          <Button
                            size="sm"
                            onClick={() => updateAppointmentStatus(appointment.id, 'completed')}
                            className="w-full"
                          >
                            Mark Complete
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ScheduleModal;
