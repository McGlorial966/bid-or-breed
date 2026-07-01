import React, { useState, useEffect } from 'react';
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
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Eye,
  MessageSquare,
  Calendar,
  Edit,
  DollarSign,
  Trash2,
  Loader2,
  CheckCircle2,
  PauseCircle,
  Clock,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import AnimalImageUploader from '@/components/animals/AnimalImageUploader';

interface ManageListingModalProps {
  isOpen: boolean;
  onClose: () => void;
  animalId: string;
  onChanged?: () => void;
}

interface AnimalData {
  id: string;
  breeder_id: string;
  name: string;
  breed: string;
  species: string;
  gender: string;
  age_months: number;
  price: number;
  description: string | null;
  vaccination_status: string | null;
  health_status: string | null;
  registration_number: string | null;
  images: string[] | null;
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
  profiles: { full_name: string; email: string } | null;
}

interface AppointmentData {
  id: string;
  scheduled_date: string;
  status: string;
  duration_minutes: number;
  profiles: { full_name: string; email: string } | null;
}

const STATUSES = ['available', 'reserved', 'sold', 'paused'];

const ManageListingModal: React.FC<ManageListingModalProps> = ({
  isOpen,
  onClose,
  animalId,
  onChanged,
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [animal, setAnimal] = useState<AnimalData | null>(null);
  const [inquiries, setInquiries] = useState<InquiryData[]>([]);
  const [appointments, setAppointments] = useState<AppointmentData[]>([]);
  const [form, setForm] = useState<Partial<AnimalData>>({});
  const [images, setImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [statusSaving, setStatusSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (user && isOpen && animalId) {
      fetchAll();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isOpen, animalId]);

  const fetchAll = async () => {
    await Promise.all([fetchAnimalData(), fetchInquiries(), fetchAppointments()]);
  };

  const fetchAnimalData = async () => {
    const { data, error } = await supabase.from('animals').select('*').eq('id', animalId).single();
    if (error) {
      console.error(error);
      return;
    }
    setAnimal(data as AnimalData);
    setForm(data as AnimalData);
    setImages((data as AnimalData).images || []);
  };

  const fetchInquiries = async () => {
    const { data } = await supabase
      .from('inquiries')
      .select('*')
      .eq('animal_id', animalId)
      .order('created_at', { ascending: false });
    const enriched = await Promise.all(
      (data || []).map(async (inq: any) => {
        const { data: p } = await supabase
          .from('profiles')
          .select('full_name, email')
          .eq('id', inq.buyer_id)
          .single();
        return { ...inq, profiles: p };
      })
    );
    setInquiries(enriched as InquiryData[]);
  };

  const fetchAppointments = async () => {
    const { data } = await supabase
      .from('appointments')
      .select('*')
      .eq('animal_id', animalId)
      .order('scheduled_date', { ascending: true });
    const enriched = await Promise.all(
      (data || []).map(async (a: any) => {
        const { data: p } = await supabase
          .from('profiles')
          .select('full_name, email')
          .eq('id', a.visitor_id)
          .single();
        return { ...a, profiles: p };
      })
    );
    setAppointments(enriched as AppointmentData[]);
  };

  const isOwner = user?.id && animal?.breeder_id === user.id;

  const saveEdit = async () => {
    if (!animal || !isOwner) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from('animals')
        .update({
          name: form.name,
          breed: form.breed,
          species: form.species,
          gender: form.gender,
          age_months: Number(form.age_months) || 0,
          price: Number(form.price) || 0,
          description: form.description ?? null,
          vaccination_status: form.vaccination_status ?? null,
          health_status: form.health_status ?? null,
          registration_number: form.registration_number ?? null,
          images: images,
          status: form.status,
        })
        .eq('id', animal.id);
      if (error) throw error;
      toast({ title: 'Saved', description: 'Listing updated.' });
      await fetchAnimalData();
      onChanged?.();
    } catch (e: any) {
      console.error(e);
      toast({ title: 'Save failed', description: e.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const quickStatus = async (status: string) => {
    if (!animal || !isOwner) return;
    setStatusSaving(true);
    try {
      const { error } = await supabase.from('animals').update({ status }).eq('id', animal.id);
      if (error) throw error;
      setAnimal({ ...animal, status });
      setForm((f) => ({ ...f, status }));
      toast({ title: 'Status updated', description: `Listing is now ${status}.` });
      onChanged?.();
    } catch (e: any) {
      toast({ title: 'Update failed', description: e.message, variant: 'destructive' });
    } finally {
      setStatusSaving(false);
    }
  };

  const doDelete = async () => {
    if (!animal || !isOwner) return;
    setDeleting(true);
    try {
      // Try hard delete; if FK constraints exist (bids etc), soft-delete instead
      const { error } = await supabase.from('animals').delete().eq('id', animal.id);
      if (error) {
        // Fallback to soft-delete
        const { error: softErr } = await supabase
          .from('animals')
          .update({ status: 'removed' })
          .eq('id', animal.id);
        if (softErr) throw softErr;
        toast({ title: 'Listing archived', description: 'Related history preserved.' });
      } else {
        toast({ title: 'Listing deleted' });
      }
      setDeleteOpen(false);
      onChanged?.();
      onClose();
    } catch (e: any) {
      toast({ title: 'Delete failed', description: e.message, variant: 'destructive' });
    } finally {
      setDeleting(false);
    }
  };

  const statusBadge = (s?: string) => {
    const map: Record<string, string> = {
      available: 'bg-green-100 text-green-800',
      reserved: 'bg-yellow-100 text-yellow-800',
      sold: 'bg-blue-100 text-blue-800',
      paused: 'bg-gray-100 text-gray-800',
      removed: 'bg-red-100 text-red-800',
    };
    return <Badge className={map[s || ''] || 'bg-gray-100 text-gray-800'}>{s || 'unknown'}</Badge>;
  };

  if (!animal) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent>
          <div className="text-center py-8">
            <Loader2 className="h-6 w-6 animate-spin mx-auto" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 flex-wrap">
              <Edit className="h-5 w-5" />
              Manage {animal.name}
              {statusBadge(animal.status)}
            </DialogTitle>
          </DialogHeader>

          {isOwner && (
            <div className="flex flex-wrap gap-2 -mt-2">
              <Button
                size="sm"
                variant="outline"
                disabled={statusSaving || animal.status === 'sold'}
                onClick={() => quickStatus('sold')}
              >
                <CheckCircle2 className="h-4 w-4 mr-1" /> Mark Sold
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={statusSaving || animal.status === 'reserved'}
                onClick={() => quickStatus('reserved')}
              >
                <Clock className="h-4 w-4 mr-1" /> Mark Reserved
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={statusSaving || animal.status === 'paused'}
                onClick={() => quickStatus('paused')}
              >
                <PauseCircle className="h-4 w-4 mr-1" /> Pause
              </Button>
              {animal.status !== 'available' && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={statusSaving}
                  onClick={() => quickStatus('available')}
                >
                  Re-open
                </Button>
              )}
              <Button
                size="sm"
                variant="destructive"
                className="ml-auto"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="h-4 w-4 mr-1" /> Delete
              </Button>
            </div>
          )}

          <div className="space-y-6 mt-2">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4 flex items-center gap-2">
                  <Eye className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Views</p>
                    <p className="text-2xl font-bold">{animal.views_count}</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Inquiries</p>
                    <p className="text-2xl font-bold">{inquiries.length}</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-purple-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Visits</p>
                    <p className="text-2xl font-bold">{appointments.length}</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-orange-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Price</p>
                    <p className="text-2xl font-bold">${Number(animal.price).toLocaleString()}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Tabs defaultValue="edit" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="edit">Edit</TabsTrigger>
                <TabsTrigger value="inquiries">Inquiries ({inquiries.length})</TabsTrigger>
                <TabsTrigger value="appointments">Visits ({appointments.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="edit" className="mt-6 space-y-4">
                {!isOwner ? (
                  <p className="text-sm text-muted-foreground">You can only edit your own listings.</p>
                ) : (
                  <>
                    <div>
                      <Label>Photos</Label>
                      <AnimalImageUploader
                        value={images}
                        onChange={setImages}
                        folder={animal.id}
                        max={6}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>Name</Label>
                        <Input
                          value={form.name || ''}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label>Breed</Label>
                        <Input
                          value={form.breed || ''}
                          onChange={(e) => setForm({ ...form, breed: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label>Species</Label>
                        <Input
                          value={form.species || ''}
                          onChange={(e) => setForm({ ...form, species: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label>Gender</Label>
                        <Select
                          value={form.gender || ''}
                          onValueChange={(v) => setForm({ ...form, gender: v })}
                        >
                          <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Age (months)</Label>
                        <Input
                          type="number"
                          value={form.age_months ?? ''}
                          onChange={(e) => setForm({ ...form, age_months: Number(e.target.value) })}
                        />
                      </div>
                      <div>
                        <Label>Price (USD)</Label>
                        <Input
                          type="number"
                          value={form.price ?? ''}
                          onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                        />
                      </div>
                      <div>
                        <Label>Vaccination status</Label>
                        <Input
                          value={form.vaccination_status || ''}
                          onChange={(e) => setForm({ ...form, vaccination_status: e.target.value })}
                          placeholder="e.g. Up to date"
                        />
                      </div>
                      <div>
                        <Label>Health status</Label>
                        <Input
                          value={form.health_status || ''}
                          onChange={(e) => setForm({ ...form, health_status: e.target.value })}
                          placeholder="e.g. excellent"
                        />
                      </div>
                      <div>
                        <Label>Registration number</Label>
                        <Input
                          value={form.registration_number || ''}
                          onChange={(e) => setForm({ ...form, registration_number: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label>Status</Label>
                        <Select
                          value={form.status || 'available'}
                          onValueChange={(v) => setForm({ ...form, status: v })}
                        >
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {STATUSES.map((s) => (
                              <SelectItem key={s} value={s}>{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label>Description</Label>
                      <Textarea
                        rows={4}
                        value={form.description || ''}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <Button variant="outline" onClick={onClose}>Cancel</Button>
                      <Button onClick={saveEdit} disabled={saving}>
                        {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                        Save Changes
                      </Button>
                    </div>
                  </>
                )}
              </TabsContent>

              <TabsContent value="inquiries" className="space-y-4 mt-6">
                {inquiries.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-8">
                      <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No inquiries yet</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {inquiries.map((inquiry) => (
                      <Card key={inquiry.id}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold">{inquiry.subject}</h4>
                            <Badge variant={inquiry.status === 'responded' ? 'default' : 'secondary'}>
                              {inquiry.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            From: {inquiry.profiles?.full_name || 'Unknown'} ({inquiry.profiles?.email || 'No email'})
                          </p>
                          <p>{inquiry.message}</p>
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
                      <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No appointments scheduled</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {appointments.map((a) => (
                      <Card key={a.id}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold">
                              {new Date(a.scheduled_date).toLocaleString()}
                            </h4>
                            <Badge variant={a.status === 'confirmed' ? 'default' : 'secondary'}>
                              {a.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            With: {a.profiles?.full_name || 'Unknown'} ({a.profiles?.email || 'No email'})
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Duration: {a.duration_minutes} minutes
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

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this listing?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove {animal.name} from the marketplace. If the listing has bids or
              appointments, it will be archived instead of permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={doDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default ManageListingModal;
