import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, Send, FileText } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface ComplaintModalProps {
  respondentId: string;
  respondentName: string;
  transactionId?: string;
  animalId?: string;
  isOpen: boolean;
  onClose: () => void;
  onComplaintSubmitted: () => void;
}

const ComplaintModal = ({ 
  respondentId, 
  respondentName, 
  transactionId, 
  animalId, 
  isOpen, 
  onClose, 
  onComplaintSubmitted 
}: ComplaintModalProps) => {
  const [complaintType, setComplaintType] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  if (!isOpen) return null;

  const complaintTypes = [
    { value: 'quality', label: 'Quality Issues' },
    { value: 'fraud', label: 'Fraudulent Activity' },
    { value: 'communication', label: 'Poor Communication' },
    { value: 'delivery', label: 'Delivery Problems' },
    { value: 'payment', label: 'Payment Issues' },
    { value: 'other', label: 'Other' }
  ];

  const priorityLevels = [
    { value: 'low', label: 'Low Priority' },
    { value: 'medium', label: 'Medium Priority' },
    { value: 'high', label: 'High Priority' },
    { value: 'urgent', label: 'Urgent' }
  ];

  const handleSubmit = async () => {
    if (!user) return;

    if (!complaintType || !subject.trim() || !description.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('complaints')
        .insert({
          complainant_id: user.id,
          respondent_id: respondentId,
          transaction_id: transactionId,
          animal_id: animalId,
          complaint_type: complaintType,
          priority_level: priority,
          subject,
          description
        });

      if (error) throw error;

      toast({
        title: "Complaint Submitted",
        description: "Your complaint has been submitted and will be reviewed by our support team.",
      });

      onComplaintSubmitted();
      onClose();
      
      // Reset form
      setComplaintType('');
      setSubject('');
      setDescription('');
      setPriority('medium');
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to submit complaint.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            File Complaint Against {respondentName}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Complaint Type */}
          <div className="space-y-2">
            <Label>Complaint Type *</Label>
            <Select value={complaintType} onValueChange={setComplaintType}>
              <SelectTrigger>
                <SelectValue placeholder="Select complaint type" />
              </SelectTrigger>
              <SelectContent>
                {complaintTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Priority Level */}
          <div className="space-y-2">
            <Label>Priority Level</Label>
            <Select value={priority} onValueChange={setPriority}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {priorityLevels.map((level) => (
                  <SelectItem key={level.value} value={level.value}>
                    {level.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Subject */}
          <div className="space-y-2">
            <Label htmlFor="subject">Subject *</Label>
            <Input
              id="subject"
              placeholder="Brief summary of the issue..."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={200}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Detailed Description *</Label>
            <Textarea
              id="description"
              placeholder="Please provide a detailed description of the issue, including dates, communications, and any relevant details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={6}
              maxLength={2000}
            />
            <div className="text-xs text-gray-500 text-right">
              {description.length}/2000 characters
            </div>
          </div>

          {/* Information Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <FileText className="h-4 w-4 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium">What happens next?</p>
                <ul className="mt-1 text-xs space-y-1">
                  <li>• Our support team will review your complaint within 24-48 hours</li>
                  <li>• Both parties will be contacted for their perspective</li>
                  <li>• You'll receive updates via email and in-app notifications</li>
                  <li>• Resolution typically takes 3-7 business days</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={loading}>
              <Send className="h-4 w-4 mr-2" />
              {loading ? "Submitting..." : "Submit Complaint"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ComplaintModal;