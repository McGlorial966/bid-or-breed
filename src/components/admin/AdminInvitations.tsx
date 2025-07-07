
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Mail, UserPlus, Send } from 'lucide-react';

const AdminInvitations = () => {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [accountType, setAccountType] = useState('bidder');
  const [isLoading, setIsLoading] = useState(false);

  const sendInvitation = async () => {
    if (!email.trim()) {
      toast({
        title: "Error",
        description: "Please enter an email address",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsLoading(true);

      // Create invitation record
      const { error: inviteError } = await supabase
        .from('admin_invitations')
        .insert({
          email: email.trim(),
          invited_by: profile?.id,
          account_type: accountType,
        });

      if (inviteError) {
        throw inviteError;
      }

      toast({
        title: "Invitation Sent",
        description: `Invitation sent to ${email} for ${accountType} account`,
      });

      setEmail('');
      setAccountType('bidder');

    } catch (error: any) {
      console.error('Error sending invitation:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to send invitation",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (profile?.account_type !== 'admin') {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="pt-6">
          <p className="text-center text-gray-600">
            Access denied. Admin privileges required.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5" />
          Send User Invitation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            type="email"
            placeholder="user@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="accountType">Account Type</Label>
          <Select value={accountType} onValueChange={setAccountType}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bidder">Bidder</SelectItem>
              <SelectItem value="breeder">Breeder</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button 
          onClick={sendInvitation}
          disabled={isLoading || !email.trim()}
          className="w-full"
        >
          <Send className="h-4 w-4 mr-2" />
          {isLoading ? "Sending..." : "Send Invitation"}
        </Button>
      </CardContent>
    </Card>
  );
};

export default AdminInvitations;
