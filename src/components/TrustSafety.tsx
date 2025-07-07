
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Agreement {
  id: string;
  agreement_type: string;
  version: string;
  accepted_at: string;
}

const TrustSafety = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchAgreements();
    }
  }, [user]);

  const fetchAgreements = async () => {
    try {
      const { data, error } = await (supabase as any)
        .from('agreements')
        .select('*')
        .eq('user_id', user?.id);

      if (error) throw error;

      setAgreements(data as Agreement[] || []);
      
      // Check which agreements are already accepted
      const hasTerms = data?.some((a: Agreement) => a.agreement_type === 'terms_of_service');
      const hasPrivacy = data?.some((a: Agreement) => a.agreement_type === 'privacy_policy');
      
      setAcceptedTerms(hasTerms || false);
      setAcceptedPrivacy(hasPrivacy || false);
    } catch (error) {
      console.error('Error fetching agreements:', error);
    }
  };

  const handleAcceptAgreement = async (type: string) => {
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await (supabase as any)
        .from('agreements')
        .insert({
          user_id: user.id,
          agreement_type: type,
          version: '1.0',
          ip_address: '127.0.0.1', // In a real app, get actual IP
          user_agent: navigator.userAgent
        });

      if (error) throw error;

      toast({
        title: "Agreement Accepted",
        description: `${type.replace('_', ' ')} has been accepted successfully.`
      });

      fetchAgreements();
    } catch (error) {
      console.error('Error accepting agreement:', error);
      toast({
        title: "Error",
        description: "Failed to save agreement. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const hasAcceptedAgreement = (type: string) => {
    return agreements.some(a => a.agreement_type === type);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Trust & Safety
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              To ensure a safe marketplace, please review and accept our terms and policies.
            </AlertDescription>
          </Alert>

          {/* Terms of Service */}
          <div className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                <h3 className="font-medium">Terms of Service</h3>
              </div>
              {hasAcceptedAgreement('terms_of_service') && (
                <CheckCircle className="h-5 w-5 text-green-500" />
              )}
            </div>
            
            <p className="text-sm text-gray-600 mb-3">
              Please read our terms of service which outline the rules and regulations for using our platform.
            </p>

            {!hasAcceptedAgreement('terms_of_service') && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="terms" 
                    checked={acceptedTerms}
                    onCheckedChange={(checked) => setAcceptedTerms(checked as boolean)}
                  />
                  <label htmlFor="terms" className="text-sm">
                    I have read and agree to the Terms of Service
                  </label>
                </div>
                <Button 
                  onClick={() => handleAcceptAgreement('terms_of_service')}
                  disabled={!acceptedTerms || loading}
                  size="sm"
                >
                  Accept Terms of Service
                </Button>
              </div>
            )}
          </div>

          {/* Privacy Policy */}
          <div className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                <h3 className="font-medium">Privacy Policy</h3>
              </div>
              {hasAcceptedAgreement('privacy_policy') && (
                <CheckCircle className="h-5 w-5 text-green-500" />
              )}
            </div>
            
            <p className="text-sm text-gray-600 mb-3">
              Learn how we collect, use, and protect your personal information.
            </p>

            {!hasAcceptedAgreement('privacy_policy') && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="privacy" 
                    checked={acceptedPrivacy}
                    onCheckedChange={(checked) => setAcceptedPrivacy(checked as boolean)}
                  />
                  <label htmlFor="privacy" className="text-sm">
                    I have read and agree to the Privacy Policy
                  </label>
                </div>
                <Button 
                  onClick={() => handleAcceptAgreement('privacy_policy')}
                  disabled={!acceptedPrivacy || loading}
                  size="sm"
                >
                  Accept Privacy Policy
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Safety Guidelines */}
      <Card>
        <CardHeader>
          <CardTitle>Safety Guidelines</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-gray-700">
            <div className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
              <p>Always meet in public places when viewing animals</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
              <p>Verify breeder credentials and ask for health certificates</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
              <p>Use our secure payment system for all transactions</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
              <p>Report suspicious activity or listings immediately</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TrustSafety;
