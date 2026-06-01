import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { Mail } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  breederId: string;
  breederName?: string;
  animalId?: string | null;
  animalName?: string;
}

const SendInquiryModal: React.FC<Props> = ({ isOpen, onClose, breederId, breederName, animalId, animalName }) => {
  const { user } = useAuth();
  const [subject, setSubject] = useState(animalName ? `Inquiry about ${animalName}` : '');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast.error('Please sign in to send an inquiry'); return; }
    if (user.id === breederId) { toast.error("You can't message yourself"); return; }
    if (!subject.trim() || !message.trim()) { toast.error('Subject and message are required'); return; }
    setSubmitting(true);
    try {
      const { error } = await supabase.from('inquiries').insert({
        animal_id: animalId ?? null,
        breeder_id: breederId,
        buyer_id: user.id,
        subject: subject.trim(),
        message: message.trim(),
        status: 'open',
      });
      if (error) throw error;
      toast.success('Inquiry sent!');
      onClose();
      setMessage('');
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to send inquiry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" /> Send Inquiry
          </DialogTitle>
          <DialogDescription>
            {breederName ? `Message ${breederName}` : 'Send a message to the breeder'}
            {animalName ? ` about ${animalName}` : ''}.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="inq-subject">Subject</Label>
            <Input id="inq-subject" value={subject} onChange={(e) => setSubject(e.target.value)} required />
          </div>
          <div>
            <Label htmlFor="inq-message">Message</Label>
            <Textarea id="inq-message" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} required placeholder="Ask about availability, health records, pricing, shipping..." />
          </div>
          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1" disabled={submitting}>{submitting ? 'Sending...' : 'Send Inquiry'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SendInquiryModal;
