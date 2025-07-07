
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { DollarSign, TrendingUp, Clock, CheckCircle } from 'lucide-react';

interface CommissionTransaction {
  id: string;
  original_amount: number;
  commission_amount: number;
  commission_percentage: number;
  net_amount: number;
  processed_at: string | null;
  created_at: string;
}

interface CommissionRate {
  id: string;
  service_type: string;
  rate_percentage: number;
  fixed_fee: number;
  is_active: boolean;
}

const CommissionTracker = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [transactions, setTransactions] = useState<CommissionTransaction[]>([]);
  const [commissionRates, setCommissionRates] = useState<CommissionRate[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchCommissionData();
    }
  }, [user]);

  const fetchCommissionData = async () => {
    try {
      setIsLoading(true);

      // Fetch user's commission transactions
      const { data: transactionsData, error: transactionsError } = await supabase
        .from('commission_transactions')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (transactionsError) throw transactionsError;
      setTransactions(transactionsData || []);

      // Fetch commission rates using fallback data
      const mockRates = [
        {
          id: '1',
          service_type: 'animal_sale',
          rate_percentage: 10.00,
          fixed_fee: 0.00,
          is_active: true
        },
        {
          id: '2',
          service_type: 'auction_sale',
          rate_percentage: 8.00,
          fixed_fee: 5.00,
          is_active: true
        }
      ];
      setCommissionRates(mockRates);

    } catch (error: any) {
      console.error('Error fetching commission data:', error);
      toast({
        title: "Error",
        description: "Failed to load commission data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const calculateCommission = (amount: number, serviceType: string) => {
    const rate = commissionRates.find(r => r.service_type === serviceType);
    if (!rate) return { commission: 0, net: amount };

    const commission = (amount * rate.rate_percentage / 100) + rate.fixed_fee;
    const net = amount - commission;

    return { commission, net };
  };

  const createCommissionTransaction = async (
    originalAmount: number,
    serviceType: string = 'animal_sale'
  ) => {
    try {
      const { commission, net } = calculateCommission(originalAmount, serviceType);
      const rate = commissionRates.find(r => r.service_type === serviceType);

      const { data, error } = await supabase
        .from('commission_transactions')
        .insert({
          user_id: user?.id,
          original_amount: originalAmount,
          commission_amount: commission,
          commission_percentage: rate?.rate_percentage || 10,
          net_amount: net,
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Commission Calculated",
        description: `Commission of $${commission.toFixed(2)} calculated for transaction`,
      });

      fetchCommissionData();
      return data;
    } catch (error: any) {
      console.error('Error creating commission transaction:', error);
      toast({
        title: "Error",
        description: "Failed to create commission transaction",
        variant: "destructive",
      });
      return null;
    }
  };

  const totalCommissions = transactions.reduce((sum, t) => sum + t.commission_amount, 0);
  const totalNet = transactions.reduce((sum, t) => sum + t.net_amount, 0);
  const pendingCommissions = transactions.filter(t => !t.processed_at).length;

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
        <h2 className="text-2xl font-bold">Commission Tracker</h2>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Commissions</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalCommissions.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Received</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalNet.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCommissions}</div>
          </CardContent>
        </Card>
      </div>

      {/* Commission Rates */}
      <Card>
        <CardHeader>
          <CardTitle>Current Commission Rates</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {commissionRates.map((rate) => (
              <div key={rate.id} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold capitalize">
                    {rate.service_type.replace('_', ' ')}
                  </h3>
                  <Badge variant="outline">{rate.rate_percentage}%</Badge>
                </div>
                {rate.fixed_fee > 0 && (
                  <p className="text-sm text-gray-600">
                    Fixed fee: ${rate.fixed_fee.toFixed(2)}
                  </p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Commission Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-semibold">${transaction.original_amount.toFixed(2)}</p>
                  <p className="text-sm text-gray-600">
                    Commission: ${transaction.commission_amount.toFixed(2)} ({transaction.commission_percentage}%)
                  </p>
                  <p className="text-sm text-gray-600">
                    Net: ${transaction.net_amount.toFixed(2)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(transaction.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {transaction.processed_at ? (
                    <Badge variant="default">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Processed
                    </Badge>
                  ) : (
                    <Badge variant="secondary">
                      <Clock className="h-3 w-3 mr-1" />
                      Pending
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>

          {transactions.length === 0 && (
            <div className="text-center py-8">
              <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Commission Transactions</h3>
              <p className="text-gray-600">Your commission transactions will appear here.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CommissionTracker;
