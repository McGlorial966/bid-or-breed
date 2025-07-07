
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';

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
  created_at: string;
}

interface CreateEscrowParams {
  buyerId: string;
  sellerId: string;
  amount: number;
  itemType: string;
  itemId?: string;
}

export const useEscrow = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [escrowAccounts, setEscrowAccounts] = useState<EscrowAccount[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const calculateCommission = async (amount: number, serviceType: string = 'animal_sale') => {
    try {
      const { data: rates, error } = await supabase
        .from('commission_rates')
        .select('*')
        .eq('service_type', serviceType)
        .eq('is_active', true)
        .single();

      if (error) throw error;

      const commission = (amount * rates.rate_percentage / 100) + rates.fixed_fee;
      return commission;
    } catch (error) {
      console.error('Error calculating commission:', error);
      return amount * 0.1; // Default 10% commission
    }
  };

  const createEscrow = async (params: CreateEscrowParams) => {
    try {
      setIsLoading(true);
      
      const commissionAmount = await calculateCommission(params.amount, params.itemType);
      
      const { data, error } = await supabase
        .from('escrow_accounts')
        .insert({
          transaction_id: crypto.randomUUID(),
          buyer_id: params.buyerId,
          seller_id: params.sellerId,
          amount: params.amount,
          commission_amount: commissionAmount,
          item_type: params.itemType,
          item_id: params.itemId,
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Escrow Created",
        description: "Escrow account has been created successfully",
      });

      return data;
    } catch (error: any) {
      console.error('Error creating escrow:', error);
      toast({
        title: "Error",
        description: "Failed to create escrow account",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const updateEscrowStatus = async (escrowId: string, status: string, reason?: string) => {
    try {
      const updateData: any = { status };
      
      if (status === 'funded') {
        updateData.funded_at = new Date().toISOString();
      } else if (status === 'delivered') {
        updateData.delivery_confirmed_at = new Date().toISOString();
      } else if (status === 'released') {
        updateData.released_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('escrow_accounts')
        .update(updateData)
        .eq('id', escrowId);

      if (error) throw error;

      // Create commission transaction when funds are released
      if (status === 'released') {
        const escrow = escrowAccounts.find(e => e.id === escrowId);
        if (escrow) {
          await supabase
            .from('commission_collections')
            .insert({
              escrow_id: escrowId,
              commission_amount: escrow.commission_amount,
              status: 'collected',
              collected_at: new Date().toISOString(),
            });
        }
      }

      toast({
        title: "Status Updated",
        description: `Escrow status updated to ${status}`,
      });

      return true;
    } catch (error: any) {
      console.error('Error updating escrow status:', error);
      toast({
        title: "Error",
        description: "Failed to update escrow status",
        variant: "destructive",
      });
      return false;
    }
  };

  const fetchEscrowAccounts = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('escrow_accounts')
        .select('*')
        .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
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

  useEffect(() => {
    fetchEscrowAccounts();
  }, [user]);

  return {
    escrowAccounts,
    isLoading,
    createEscrow,
    updateEscrowStatus,
    fetchEscrowAccounts,
    calculateCommission,
  };
};
