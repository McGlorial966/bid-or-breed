
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, DollarSign, Calculator, History } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface CommissionTransaction {
  id: string;
  original_amount: number;
  commission_percentage: number;
  commission_amount: number;
  net_amount: number;
  created_at: string;
  processed_at: string | null;
}

const CommissionTracker = () => {
  const { user, profile } = useAuth();
  const [commissions, setCommissions] = useState<CommissionTransaction[]>([]);
  const [totalCommissionPaid, setTotalCommissionPaid] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user && profile?.account_type === 'breeder') {
      fetchCommissions();
    } else {
      setIsLoading(false);
    }
  }, [user, profile]);

  const fetchCommissions = async () => {
    try {
      const { data, error } = await supabase
        .from('commission_transactions')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching commissions:', error);
        return;
      }

      setCommissions(data || []);
      
      // Calculate total commission paid
      const total = data?.reduce((sum, commission) => sum + commission.commission_amount, 0) || 0;
      setTotalCommissionPaid(total);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const CommissionCalculator = () => {
    const [saleAmount, setSaleAmount] = useState('');
    const commission = parseFloat(saleAmount) * 0.1 || 0;
    const netAmount = parseFloat(saleAmount) - commission || 0;

    return (
      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Commission Calculator
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Sale Amount (R)</label>
              <input
                type="number"
                value={saleAmount}
                onChange={(e) => setSaleAmount(e.target.value)}
                placeholder="Enter sale amount"
                className="w-full p-2 border rounded-md mt-1"
              />
            </div>
            
            {saleAmount && (
              <div className="bg-green-50 p-3 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Sale Amount:</span>
                  <span className="font-medium">R{parseFloat(saleAmount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Commission (10%):</span>
                  <span className="font-medium text-red-600">-R{commission.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="font-medium">You Keep:</span>
                  <span className="font-bold text-green-600">R{netAmount.toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  if (profile?.account_type !== 'breeder') {
    return null;
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 rounded-lg mb-4"></div>
          <div className="h-24 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <CommissionCalculator />
      
      {/* Commission Summary */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Total Sales</p>
                <p className="font-bold">
                  R{commissions.reduce((sum, c) => sum + c.original_amount, 0).toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-sm text-gray-600">Total Commission</p>
                <p className="font-bold text-red-600">R{totalCommissionPaid.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Commission History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Commission History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {commissions.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No commission transactions yet</p>
          ) : (
            <div className="space-y-3">
              {commissions.map((commission) => (
                <div key={commission.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Sale: R{commission.original_amount}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(commission.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-red-600">
                      Commission: R{commission.commission_amount}
                    </p>
                    <p className="font-medium text-green-600">
                      Net: R{commission.net_amount}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CommissionTracker;
