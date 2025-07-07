
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Shield, UserPlus } from 'lucide-react';

const AdminPromotion = () => {
  const { profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const promoteToAdmin = async (targetEmail: string) => {
    try {
      setIsLoading(true);

      // Find user by email
      const { data: profiles, error: findError } = await supabase
        .from('profiles')
        .select('id, email, account_type')
        .eq('email', targetEmail)
        .single();

      if (findError) {
        throw new Error('User not found');
      }

      // Update account type to admin
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ account_type: 'admin' })
        .eq('id', profiles.id);

      if (updateError) {
        throw updateError;
      }

      toast({
        title: "Admin Promoted",
        description: `User ${targetEmail} has been promoted to admin`,
      });

      setEmail('');
      
      // Refresh profile if it's the current user
      if (profiles.email === profile?.email) {
        await refreshProfile();
      }

    } catch (error: any) {
      console.error('Error promoting to admin:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to promote user to admin",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const promoteCurrentUser = async () => {
    if (profile?.email) {
      await promoteToAdmin(profile.email);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Admin Promotion
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {profile?.account_type !== 'admin' && (
          <div className="space-y-2">
            <p className="text-sm text-gray-600">
              Promote yourself to admin for testing:
            </p>
            <Button 
              onClick={promoteCurrentUser}
              disabled={isLoading}
              className="w-full"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Make Me Admin
            </Button>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="email">Promote User by Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="user@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button 
            onClick={() => promoteToAdmin(email)}
            disabled={isLoading || !email.trim()}
            className="w-full"
          >
            <Shield className="h-4 w-4 mr-2" />
            Promote to Admin
          </Button>
        </div>

        {profile?.account_type === 'admin' && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-800 font-medium">
              ✓ You are already an admin
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AdminPromotion;
