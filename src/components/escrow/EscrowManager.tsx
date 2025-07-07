
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Shield, Clock, CheckCircle, AlertTriangle, Upload } from 'lucide-react';

interface EscrowAccount {
  id: string;
  transaction_id: string;
  buyer_id: string;
  seller_id: string;
  amount: number;
  commission_amount: number;
  status: string;
  item_type: string;
  item_id: string | null;
  funded_at: string | null;
  delivery_expected_at: string | null;
  delivery_confirmed_at: string | null;
  auto_release_at: string | null;
  created_at: string;
}

interface DeliveryConfirmation {
  confirmation_type: 'buyer_confirmation' | 'seller_proof' | 'tracking_update' | 'admin_override';
  confirmation_message: string;
  proof_data?: any;
}

const EscrowManager = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [escrowAccounts, setEscrowAccounts] = useState<EscrowAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEscrow, setSelectedEscrow] = useState<EscrowAccount | null>(null);
  const [confirmationData, setConfirmationData] = useState<DeliveryConfirmation>({
    confirmation_type: 'buyer_confirmation',
    confirmation_message: '',
  });

  useEffect(() => {
    if (user) {
      fetchEscrowAccounts();
    }
  }, [user]);

  const fetchEscrowAccounts = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('escrow_accounts')
        .select('*')
        .or(`buyer_id.eq.${user?.id},seller_id.eq.${user?.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEscrowAccounts(data || []);
    } catch (error: any) {
      console.error('Error fetching escrow accounts:', error);
      toast({
        title: "Error",
        description: "Failed to load escrow accounts",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const createEscrowAccount = async (transactionData: {
    buyerId: string;
    sellerId: string;
    amount: number;
    commissionAmount: number;
    itemType: string;
    itemId?: string;
  }) => {
    try {
      const { data, error } = await supabase
        .from('escrow_accounts')
        .insert({
          transaction_id: crypto.randomUUID(),
          buyer_id: transactionData.buyerId,
          seller_id: transactionData.sellerId,
          amount: transactionData.amount,
          commission_amount: transactionData.commissionAmount,
          item_type: transactionData.itemType,
          item_id: transactionData.itemId,
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Escrow Created",
        description: "Escrow account has been created successfully",
      });

      fetchEscrowAccounts();
      return data;
    } catch (error: any) {
      console.error('Error creating escrow:', error);
      toast({
        title: "Error",
        description: "Failed to create escrow account",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateEscrowStatus = async (escrowId: string, newStatus: string, reason?: string) => {
    try {
      const updateData: any = { status: newStatus };
      
      if (newStatus === 'funded') {
        updateData.funded_at = new Date().toISOString();
      } else if (newStatus === 'delivered') {
        updateData.delivery_confirmed_at = new Date().toISOString();
      } else if (newStatus === 'released') {
        updateData.released_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('escrow_accounts')
        .update(updateData)
        .eq('id', escrowId);

      if (error) throw error;

      // Log the state transition
      await supabase
        .from('escrow_state_transitions')
        .insert({
          escrow_id: escrowId,
          to_status: newStatus,
          reason: reason,
          initiated_by: user?.id,
        });

      toast({
        title: "Status Updated",
        description: `Escrow status updated to ${newStatus}`,
      });

      fetchEscrowAccounts();
    } catch (error: any) {
      console.error('Error updating escrow status:', error);
      toast({
        title: "Error",
        description: "Failed to update escrow status",
        variant: "destructive",
      });
    }
  };

  const submitDeliveryConfirmation = async (escrowId: string) => {
    try {
      const { error } = await supabase
        .from('delivery_confirmations')
        .insert({
          escrow_id: escrowId,
          confirmation_type: confirmationData.confirmation_type,
          confirmed_by: user?.id,
          confirmation_message: confirmationData.confirmation_message,
          proof_data: confirmationData.proof_data,
        });

      if (error) throw error;

      toast({
        title: "Confirmation Submitted",
        description: "Delivery confirmation has been submitted",
      });

      setConfirmationData({
        confirmation_type: 'buyer_confirmation',
        confirmation_message: '',
      });
      setSelectedEscrow(null);
    } catch (error: any) {
      console.error('Error submitting confirmation:', error);
      toast({
        title: "Error",
        description: "Failed to submit delivery confirmation",
        variant: "destructive",
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'funded':
        return <Shield className="h-4 w-4" />;
      case 'delivered':
        return <CheckCircle className="h-4 w-4" />;
      case 'disputed':
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <Shield className="h-4 w-4" />;
    }
  };

  const canUpdateStatus = (escrow: EscrowAccount, targetStatus: string) => {
    const isBuyer = escrow.buyer_id === user?.id;
    const isSeller = escrow.seller_id === user?.id;

    switch (targetStatus) {
      case 'funded':
        return isBuyer && escrow.status === 'pending';
      case 'in_transit':
        return isSeller && escrow.status === 'funded';
      case 'delivered':
        return isSeller && escrow.status === 'in_transit';
      case 'released':
        return isBuyer && escrow.status === 'delivered';
      default:
        return false;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-bidbreed-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Escrow Management</h2>
      </div>

      <div className="grid gap-4">
        {escrowAccounts.map((escrow) => (
          <Card key={escrow.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {getStatusIcon(escrow.status)}
                  Transaction #{escrow.transaction_id.slice(0, 8)}
                </CardTitle>
                <Badge variant={getEscrowStatusVariant(escrow.status)}>
                  {escrow.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Amount</p>
                  <p className="font-semibold">${escrow.amount.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Commission</p>
                  <p className="font-semibold">${escrow.commission_amount.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Item Type</p>
                  <p className="font-semibold capitalize">{escrow.item_type}</p>
                </div>
              </div>

              <div className="flex gap-2 mt-4">
                {canUpdateStatus(escrow, 'funded') && (
                  <Button
                    onClick={() => updateEscrowStatus(escrow.id, 'funded')}
                    size="sm"
                  >
                    Fund Escrow
                  </Button>
                )}
                {canUpdateStatus(escrow, 'in_transit') && (
                  <Button
                    onClick={() => updateEscrowStatus(escrow.id, 'in_transit')}
                    size="sm"
                  >
                    Mark In Transit
                  </Button>
                )}
                {canUpdateStatus(escrow, 'delivered') && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        onClick={() => setSelectedEscrow(escrow)}
                        size="sm"
                      >
                        Confirm Delivery
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Confirm Delivery</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium">Confirmation Message</label>
                          <Textarea
                            value={confirmationData.confirmation_message}
                            onChange={(e) => setConfirmationData({
                              ...confirmationData,
                              confirmation_message: e.target.value
                            })}
                            placeholder="Describe the delivery confirmation..."
                          />
                        </div>
                        <Button
                          onClick={() => {
                            updateEscrowStatus(escrow.id, 'delivered');
                            submitDeliveryConfirmation(escrow.id);
                          }}
                          className="w-full"
                        >
                          Confirm Delivery
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
                {canUpdateStatus(escrow, 'released') && (
                  <Button
                    onClick={() => updateEscrowStatus(escrow.id, 'released')}
                    size="sm"
                    variant="default"
                  >
                    Release Funds
                  </Button>
                )}
              </div>

              {escrow.auto_release_at && (
                <p className="text-xs text-gray-500 mt-2">
                  Auto-release: {new Date(escrow.auto_release_at).toLocaleDateString()}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {escrowAccounts.length === 0 && (
        <Card>
          <CardContent className="p-6 text-center">
            <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Escrow Accounts</h3>
            <p className="text-gray-600">You don't have any escrow accounts yet.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

const getEscrowStatusVariant = (status: string) => {
  switch (status) {
    case 'released':
      return 'default';
    case 'disputed':
      return 'destructive';
    case 'in_transit':
      return 'secondary';
    case 'funded':
      return 'outline';
    default:
      return 'outline';
  }
};

export default EscrowManager;
