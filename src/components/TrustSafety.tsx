import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Shield, Lock, FileText, CreditCard, CheckCircle, AlertTriangle, User, Award } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface TrustSafetyProps {
  currentBid?: number;
  auctionId?: string;
}

const TrustSafety: React.FC<TrustSafetyProps> = ({ currentBid = 2500, auctionId }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [verificationStatus] = useState({
    identity: 'completed',
    financial: 'pending',
    references: 'not_started',
    background: 'completed'
  });

  const [agreements, setAgreements] = useState({
    animal_welfare: false,
    health_guarantee: false,
    return_policy: false
  });

  const escrowStatus = {
    amount: currentBid,
    status: 'held',
    buyerConfirmation: false,
    releaseDate: '2024-07-15'
  };

  const handleAgreementChange = async (agreementType: string, checked: boolean) => {
    if (!user) return;

    setAgreements(prev => ({ ...prev, [agreementType]: checked }));

    if (checked) {
      try {
        const { error } = await supabase
          .from('agreements')
          .insert({
            user_id: user.id,
            agreement_type: agreementType,
            related_bid_id: auctionId,
            ip_address: window.location.hostname,
            user_agent: navigator.userAgent
          });

        if (error) throw error;

        toast({
          title: "Agreement Signed",
          description: `You have successfully agreed to the ${agreementType.replace('_', ' ')} terms.`,
        });
      } catch (error) {
        console.error('Error signing agreement:', error);
        // Revert the checkbox state
        setAgreements(prev => ({ ...prev, [agreementType]: false }));
        toast({
          title: "Error",
          description: "Failed to sign agreement. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const AgreementModal = ({ title, content }: { title: string; content: string }) => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">View Agreement</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="prose prose-sm max-w-none">
          <div dangerouslySetInnerHTML={{ __html: content }} />
        </div>
      </DialogContent>
    </Dialog>
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600';
      case 'pending': return 'text-yellow-600';
      case 'not_started': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'pending': return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      default: return <Shield className="h-5 w-5 text-gray-600" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-bidbreed-dark-text mb-2">Trust & Safety Center</h1>
        <p className="text-gray-600">Ensuring secure transactions and ethical breeding practices</p>
      </div>

      <Tabs defaultValue="verification" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="verification">Verification</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="agreements">Agreements</TabsTrigger>
          <TabsTrigger value="policies">Policies</TabsTrigger>
        </TabsList>

        <TabsContent value="verification" className="space-y-6">
          {/* Verification Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Verification Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(verificationStatus.identity)}
                    <div>
                      <div className="font-semibold">Identity Verification</div>
                      <div className="text-sm text-gray-600">Government ID and personal details</div>
                    </div>
                  </div>
                  <Badge variant={verificationStatus.identity === 'completed' ? 'default' : 'secondary'}>
                    {verificationStatus.identity === 'completed' ? 'Verified' : 'Pending'}
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(verificationStatus.financial)}
                    <div>
                      <div className="font-semibold">Financial Verification</div>
                      <div className="text-sm text-gray-600">Bank account and payment method</div>
                    </div>
                  </div>
                  <Badge variant={verificationStatus.financial === 'completed' ? 'default' : 'secondary'}>
                    {verificationStatus.financial === 'completed' ? 'Verified' : 'Pending'}
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(verificationStatus.references)}
                    <div>
                      <div className="font-semibold">Veterinary References</div>
                      <div className="text-sm text-gray-600">Professional references from veterinarians</div>
                    </div>
                  </div>
                  <Badge variant={verificationStatus.references === 'completed' ? 'default' : 'secondary'}>
                    {verificationStatus.references === 'completed' ? 'Verified' : 'Not Started'}
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(verificationStatus.background)}
                    <div>
                      <div className="font-semibold">Background Check</div>
                      <div className="text-sm text-gray-600">Criminal background screening</div>
                    </div>
                  </div>
                  <Badge variant={verificationStatus.background === 'completed' ? 'default' : 'secondary'}>
                    {verificationStatus.background === 'completed' ? 'Verified' : 'Pending'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Breeder Certifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Breeder Certifications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-semibold">AKC Breeder of Merit</span>
                  </div>
                  <p className="text-sm text-gray-600">Certified by American Kennel Club</p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-semibold">Health Testing Certified</span>
                  </div>
                  <p className="text-sm text-gray-600">All breeding stock health tested</p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-semibold">Facility Inspected</span>
                  </div>
                  <p className="text-sm text-gray-600">Breeding facility meets standards</p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-semibold">Ethics Pledge Signed</span>
                  </div>
                  <p className="text-sm text-gray-600">Committed to ethical breeding practices</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments" className="space-y-6">
          {/* Enhanced Escrow Service with Dynamic Amount */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Secure Escrow Service
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div>
                    <div className="font-semibold">Current Escrow Amount</div>
                    <div className="text-sm text-gray-600">
                      Reflects the current winning bid - updates in real-time
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-bidbreed-purple">
                    R{escrowStatus.amount.toLocaleString()}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg">
                    <div className="font-semibold mb-2">Payment Status</div>
                    <Badge className="bg-yellow-100 text-yellow-800">
                      Funds Held in Escrow
                    </Badge>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <div className="font-semibold mb-2">Release Date</div>
                    <div className="text-gray-600">{escrowStatus.releaseDate}</div>
                  </div>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="font-semibold mb-2">How Escrow Works</div>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div>1. Buyer deposits funds into secure escrow account</div>
                    <div>2. Seller ships pet with tracking and insurance</div>
                    <div>3. Buyer inspects pet and confirms satisfaction</div>
                    <div>4. Funds are released to seller upon confirmation</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Protection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment Protection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600 mb-2" />
                  <div className="font-semibold mb-1">Fraud Protection</div>
                  <p className="text-sm text-gray-600">Advanced fraud detection and prevention</p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600 mb-2" />
                  <div className="font-semibold mb-1">Secure Processing</div>
                  <p className="text-sm text-gray-600">PCI DSS compliant payment processing</p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600 mb-2" />
                  <div className="font-semibold mb-1">Buyer Protection</div>
                  <p className="text-sm text-gray-600">Money-back guarantee for qualifying issues</p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600 mb-2" />
                  <div className="font-semibold mb-1">Dispute Resolution</div>
                  <p className="text-sm text-gray-600">Mediation service for transaction disputes</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="agreements" className="space-y-6">
          {/* Enhanced Digital Contracts with Checkboxes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Required Agreements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="animal_welfare"
                      checked={agreements.animal_welfare}
                      onCheckedChange={(checked) => 
                        handleAgreementChange('animal_welfare', checked as boolean)
                      }
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <label htmlFor="animal_welfare" className="font-semibold cursor-pointer">
                        Animal Welfare Agreement
                      </label>
                      <p className="text-sm text-gray-600 mt-1 mb-3">
                        Commitment to provide proper care, nutrition, and veterinary attention
                      </p>
                      <AgreementModal
                        title="Animal Welfare Agreement"
                        content="<p>By signing this agreement, you commit to providing proper care, nutrition, housing, and veterinary attention to the animal. You agree to maintain the animal's health and wellbeing throughout its life...</p>"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="health_guarantee"
                      checked={agreements.health_guarantee}
                      onCheckedChange={(checked) => 
                        handleAgreementChange('health_guarantee', checked as boolean)
                      }
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <label htmlFor="health_guarantee" className="font-semibold cursor-pointer">
                        Health Guarantee Contract
                      </label>
                      <p className="text-sm text-gray-600 mt-1 mb-3">
                        2-year health guarantee covering genetic conditions and defects
                      </p>
                      <AgreementModal
                        title="Health Guarantee Contract"
                        content="<p>This health guarantee covers genetic conditions and defects for a period of 2 years from the date of purchase. The breeder guarantees that the animal is free from genetic defects...</p>"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="return_policy"
                      checked={agreements.return_policy}
                      onCheckedChange={(checked) => 
                        handleAgreementChange('return_policy', checked as boolean)
                      }
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <label htmlFor="return_policy" className="font-semibold cursor-pointer">
                        Return & Rehoming Policy
                      </label>
                      <p className="text-sm text-gray-600 mt-1 mb-3">
                        30-day return policy and lifetime rehoming support
                      </p>
                      <AgreementModal
                        title="Return & Rehoming Policy"
                        content="<p>30-day return policy allows you to return the animal within 30 days if you are unable to provide proper care. Lifetime rehoming support means the breeder will assist with rehoming...</p>"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-medium text-green-800">
                      {Object.values(agreements).filter(Boolean).length} of 3 agreements signed
                    </span>
                  </div>
                  <Progress 
                    value={(Object.values(agreements).filter(Boolean).length / 3) * 100} 
                    className="mt-2"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="policies" className="space-y-6">
          {/* Platform Policies */}
          <Card>
            <CardHeader>
              <CardTitle>Platform Policies</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <div className="font-semibold mb-2">Ethical Breeding Standards</div>
                  <p className="text-sm text-gray-600">
                    All breeders must adhere to strict ethical breeding practices including proper socialization, 
                    health testing, and facility standards.
                  </p>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="font-semibold mb-2">Animal Welfare Protection</div>
                  <p className="text-sm text-gray-600">
                    Zero tolerance policy for puppy mills, backyard breeders, and any form of animal abuse or neglect.
                  </p>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="font-semibold mb-2">Buyer Responsibility</div>
                  <p className="text-sm text-gray-600">
                    Buyers must demonstrate readiness for pet ownership including proper housing, financial stability, 
                    and commitment to long-term care.
                  </p>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="font-semibold mb-2">Transaction Security</div>
                  <p className="text-sm text-gray-600">
                    All transactions are protected by our escrow service, identity verification, and comprehensive 
                    insurance coverage.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TrustSafety;
