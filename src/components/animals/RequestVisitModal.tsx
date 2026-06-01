import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { Calendar } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  animalId: string;
  breederId: string;
  animalName: string;
}

const RequestVisitModal: React.FC<Props> = ({ isOpen, onClose, animalId, breederId, animalName }) => {
  const { user } = useAuth();
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState('60');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in to schedule a visit');
      return;
    }
    if (user.id === breederId) {
      toast.error("You can't schedule a visit on your own listing");
      return;
    }
    if (!date || !time) {
      toast.error('Please choose a date and time');
      return;
    }
    setSubmitting(true);
    try {
      const scheduled = new Date(`${date}T${time}`);
      if (isNaN(scheduled.getTime()) || scheduled.getTime() < Date.now()) {
        toast.error('Please pick a future date and time');
        setSubmitting(false);
        return;
      }
      const { error } = await supabase.from('appointments').insert({
        animal_id: animalId,
        breeder_id: breederId,
        visitor_id: user.id,
        scheduled_date: scheduled.toISOString(),
        duration_minutes: parseInt(duration, 10),
        visitor_notes: notes || null,
        status: 'pending',
      });
      if (error) throw error;
      toast.success('Visit request sent!');
      onClose();
      setDate(''); setTime(''); setDuration('60'); setNotes('');
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to send request');
    } finally {
      setSubmitting(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" /> Schedule a Visit
          </DialogTitle>
          <DialogDescription>Request a time to visit {animalName} with the breeder.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="visit-date">Date</Label>
              <Input id="visit-date" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="visit-time">Time</Label>
              <Input id="visit-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
            </div>
          </div>
          <div>
            <Label>Duration</Label>
            <Select value={duration} onValueChange={setDuration}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="30">30 minutes</SelectItem>
                <SelectItem value="60">1 hour</SelectItem>
                <SelectItem value="90">1.5 hours</SelectItem>
                <SelectItem value="120">2 hours</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="visit-notes">Notes (optional)</Label>
            <Textarea id="visit-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything the breeder should know..." />
          </div>
          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1" disabled={submitting}>{submitting ? 'Sending...' : 'Request Visit'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default RequestVisitModal;
