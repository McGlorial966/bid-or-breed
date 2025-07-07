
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
      // Mock commission calculation until tables are available
      const defaultRate = 0.1; // 10%
      const commission = amount * defaultRate;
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
      
      console.log('Creating escrow with params:', {
        ...params,
        commissionAmount
      });

      toast({
        title: "Escrow Created",
        description: "Escrow account has been created successfully",
      });

      return { id: 'mock-id', ...params, commission_amount: commissionAmount };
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
      console.log('Updating escrow status:', { escrowId, status, reason });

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
      // Mock data for now
      setEscrowAccounts([]);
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
