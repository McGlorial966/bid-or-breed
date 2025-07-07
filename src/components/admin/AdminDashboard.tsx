
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { DollarSign, TrendingUp, Shield, AlertTriangle } from 'lucide-react';

interface RevenueAccount {
  id: string;
  total_commission_collected: number;
  total_escrow_fees: number;
  last_updated: string;
}

interface CommissionCollection {
  id: string;
  commission_amount: number;
  collection_method: string;
  status: string;
  collected_at: string | null;
  created_at: string;
}

interface EscrowAccount {
  id: string;
  transaction_id: string;
  amount: number;
  commission_amount: number;
  status: string;
  item_type: string;
  created_at: string;
  buyer_id: string;
  seller_id: string;
}

const AdminDashboard = () => {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [revenueAccount, setRevenueAccount] = useState<RevenueAccount | null>(null);
  const [commissionCollections, setCommissionCollections] = useState<CommissionCollection[]>([]);
  const [escrowAccounts, setEscrowAccounts] = useState<EscrowAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (profile?.account_type === 'admin') {
      fetchAdminData();
    }
  }, [profile]);

  const fetchAdminData = async () => {
    try {
      setIsLoading(true);

      // Fetch revenue account using raw query
      const { data: revenueData, error: revenueError } = await supabase
        .rpc('get_admin_revenue_account')
        .select('*');

      if (revenueError) {
        console.error('Revenue account error:', revenueError);
        // Fallback: create mock data for now
        setRevenueAccount({
          id: '1',
          total_commission_collected: 0,
          total_escrow_fees: 0,
          last_updated: new Date().toISOString()
        });
      } else {
        setRevenueAccount(revenueData);
      }

      // Fetch commission collections using raw query
      const { data: commissionsData, error: commissionsError } = await supabase
        .rpc('get_commission_collections')
        .select('*');

      if (commissionsError) {
        console.error('Commission collections error:', commissionsError);
        setCommissionCollections([]);
      } else {
        setCommissionCollections(commissionsData || []);
      }

      // Fetch escrow accounts using raw query
      const { data: escrowData, error: escrowError } = await supabase
        .rpc('get_escrow_accounts')
        .select('*');

      if (escrowError) {
        console.error('Escrow accounts error:', escrowError);
        setEscrowAccounts([]);
      } else {
        setEscrowAccounts(escrowData || []);
      }

    } catch (error: any) {
      console.error('Error fetching admin data:', error);
      toast({
        title: "Error",
        description: "Failed to load admin dashboard data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (profile?.account_type !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-96">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p className="text-gray-600">You need admin privileges to access this dashboard.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-bidbreed-primary mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      {/* Revenue Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Commission Collected</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${revenueAccount?.total_commission_collected?.toFixed(2) || '0.00'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Escrow Fees</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${revenueAccount?.total_escrow_fees?.toFixed(2) || '0.00'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Escrow Accounts</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {escrowAccounts.filter(e => !['released', 'refunded'].includes(e.status)).length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="commissions" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="commissions">Commission Collections</TabsTrigger>
          <TabsTrigger value="escrow">Escrow Management</TabsTrigger>
        </TabsList>

        <TabsContent value="commissions" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Commission Collections</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {commissionCollections.map((commission) => (
                  <div key={commission.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-semibold">${commission.commission_amount.toFixed(2)}</p>
                      <p className="text-sm text-gray-600">{commission.collection_method}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(commission.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant={commission.status === 'collected' ? 'default' : 'secondary'}>
                      {commission.status}
                    </Badge>
                  </div>
                ))}
                {commissionCollections.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No commission collections yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="escrow" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Escrow Accounts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {escrowAccounts.map((escrow) => (
                  <div key={escrow.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-semibold">${escrow.amount.toFixed(2)}</p>
                      <p className="text-sm text-gray-600">
                        Commission: ${escrow.commission_amount.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {escrow.item_type} • {new Date(escrow.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant={getEscrowStatusVariant(escrow.status)}>
                        {escrow.status}
                      </Badge>
                      <p className="text-xs text-gray-500 mt-1">
                        ID: {escrow.transaction_id.slice(0, 8)}...
                      </p>
                    </div>
                  </div>
                ))}
                {escrowAccounts.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No escrow accounts yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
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
    default:
      return 'outline';
  }
};

export default AdminDashboard;
