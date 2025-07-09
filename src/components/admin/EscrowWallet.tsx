import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { DollarSign, Users, AlertTriangle, RefreshCw, Eye, AlertCircle, FileText } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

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
  funded_at: string | null;
  auto_release_at: string | null;
  buyer_profile?: {
    full_name: string;
    email: string;
    profile_image_url: string | null;
  } | null;
  seller_profile?: {
    full_name: string;
    email: string;
    profile_image_url: string | null;
  } | null;
}

interface Complaint {
  id: string;
  complainant_id: string;
  respondent_id: string;
  subject: string;
  description: string;
  status: string;
  created_at: string;
  transaction_id: string | null;
  complainant_profile?: {
    full_name: string;
    email: string;
  } | null;
  respondent_profile?: {
    full_name: string;
    email: string;
  } | null;
}

const EscrowWallet = () => {
  const { toast } = useToast();
  const [escrowAccounts, setEscrowAccounts] = useState<EscrowAccount[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEscrow, setSelectedEscrow] = useState<EscrowAccount | null>(null);

  useEffect(() => {
    fetchEscrowData();
  }, []);

  const fetchEscrowData = async () => {
    try {
      setIsLoading(true);

      // Fetch escrow accounts with profile information
      const { data: escrowData, error: escrowError } = await supabase
        .from('escrow_accounts')
        .select(`
          *,
          buyer_profile:profiles!buyer_id(full_name, email, profile_image_url),
          seller_profile:profiles!seller_id(full_name, email, profile_image_url)
        `)
        .order('created_at', { ascending: false });

      if (escrowError) throw escrowError;

      // Fetch transaction-related complaints
      const { data: complaintsData, error: complaintsError } = await supabase
        .from('complaints')
        .select(`
          *,
          complainant_profile:profiles!complainant_id(full_name, email),
          respondent_profile:profiles!respondent_id(full_name, email)
        `)
        .not('transaction_id', 'is', null)
        .order('created_at', { ascending: false });

      if (complaintsError) throw complaintsError;

      setEscrowAccounts((escrowData as any) || []);
      setComplaints((complaintsData as any) || []);

    } catch (error: any) {
      console.error('Error fetching escrow data:', error);
      toast({
        title: "Error",
        description: "Failed to load escrow data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefund = async (escrowId: string, reason: string) => {
    try {
      const { error } = await supabase
        .from('escrow_accounts')
        .update({
          status: 'refunded',
          updated_at: new Date().toISOString()
        })
        .eq('id', escrowId);

      if (error) throw error;

      toast({
        title: "Refund Processed",
        description: "The escrow funds have been refunded successfully",
      });

      fetchEscrowData();
    } catch (error: any) {
      console.error('Error processing refund:', error);
      toast({
        title: "Error",
        description: "Failed to process refund",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'funded': return 'bg-blue-500';
      case 'in_transit': return 'bg-purple-500';
      case 'delivered': return 'bg-green-500';
      case 'disputed': return 'bg-red-500';
      case 'released': return 'bg-green-600';
      case 'refunded': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  const totalFunds = escrowAccounts.reduce((sum, account) => sum + account.amount, 0);
  const totalCommissions = escrowAccounts.reduce((sum, account) => sum + account.commission_amount, 0);
  const activeEscrows = escrowAccounts.filter(e => !['released', 'refunded'].includes(e.status));
  const disputedEscrows = escrowAccounts.filter(e => e.status === 'disputed');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Funds in Escrow</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalFunds.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Commissions</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalCommissions.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Escrows</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeEscrows.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Disputed Transactions</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{disputedEscrows.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="escrows" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="escrows">Escrow Accounts</TabsTrigger>
          <TabsTrigger value="complaints">Transaction Complaints</TabsTrigger>
        </TabsList>

        <TabsContent value="escrows" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Escrow Accounts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {escrowAccounts.map((escrow) => (
                  <div key={escrow.id} className="border rounded-lg p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Badge className={getStatusColor(escrow.status)}>
                          {escrow.status}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {escrow.transaction_id.slice(0, 8)}...
                        </span>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">${escrow.amount.toFixed(2)}</div>
                        <div className="text-sm text-muted-foreground">
                          Commission: ${escrow.commission_amount.toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Buyer */}
                      <div className="flex items-center space-x-3">
                        <Avatar>
                          <AvatarImage src={escrow.buyer_profile?.profile_image_url || ''} />
                          <AvatarFallback>
                            {escrow.buyer_profile?.full_name?.charAt(0) || 'B'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">Buyer</div>
                          <div className="text-sm">{escrow.buyer_profile?.full_name}</div>
                          <div className="text-xs text-muted-foreground">
                            {escrow.buyer_profile?.email}
                          </div>
                        </div>
                      </div>

                      {/* Seller */}
                      <div className="flex items-center space-x-3">
                        <Avatar>
                          <AvatarImage src={escrow.seller_profile?.profile_image_url || ''} />
                          <AvatarFallback>
                            {escrow.seller_profile?.full_name?.charAt(0) || 'S'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">Seller</div>
                          <div className="text-sm">{escrow.seller_profile?.full_name}</div>
                          <div className="text-xs text-muted-foreground">
                            {escrow.seller_profile?.email}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t">
                      <div className="text-sm text-muted-foreground">
                        Created {formatDistanceToNow(new Date(escrow.created_at))} ago
                        {escrow.auto_release_at && (
                          <span className="ml-2">
                            • Auto-release: {formatDistanceToNow(new Date(escrow.auto_release_at))}
                          </span>
                        )}
                      </div>

                      <div className="flex space-x-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" onClick={() => setSelectedEscrow(escrow)}>
                              <Eye className="h-4 w-4 mr-1" />
                              Details
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Escrow Details</DialogTitle>
                            </DialogHeader>
                            {selectedEscrow && (
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                  <div>
                                    <strong>Transaction ID:</strong> {selectedEscrow.transaction_id}
                                  </div>
                                  <div>
                                    <strong>Status:</strong> {selectedEscrow.status}
                                  </div>
                                  <div>
                                    <strong>Amount:</strong> ${selectedEscrow.amount.toFixed(2)}
                                  </div>
                                  <div>
                                    <strong>Commission:</strong> ${selectedEscrow.commission_amount.toFixed(2)}
                                  </div>
                                  <div>
                                    <strong>Item Type:</strong> {selectedEscrow.item_type}
                                  </div>
                                  <div>
                                    <strong>Created:</strong> {new Date(selectedEscrow.created_at).toLocaleString()}
                                  </div>
                                </div>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>

                        {escrow.status !== 'refunded' && escrow.status !== 'released' && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="destructive" size="sm">
                                <AlertCircle className="h-4 w-4 mr-1" />
                                Refund
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Process Refund</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to refund this escrow transaction? This action cannot be undone.
                                  The buyer will receive ${escrow.amount.toFixed(2)} back to their account.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleRefund(escrow.id, 'Admin refund')}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Process Refund
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {escrowAccounts.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No escrow accounts found
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="complaints" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Transaction-Related Complaints</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {complaints.map((complaint) => (
                  <div key={complaint.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{complaint.subject}</span>
                        <Badge variant={complaint.status === 'open' ? 'destructive' : 'default'}>
                          {complaint.status}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(complaint.created_at))} ago
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground">{complaint.description}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t">
                      <div>
                        <div className="text-xs font-medium text-muted-foreground mb-1">Complainant</div>
                        <div className="text-sm">{complaint.complainant_profile?.full_name}</div>
                        <div className="text-xs text-muted-foreground">{complaint.complainant_profile?.email}</div>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-muted-foreground mb-1">Respondent</div>
                        <div className="text-sm">{complaint.respondent_profile?.full_name}</div>
                        <div className="text-xs text-muted-foreground">{complaint.respondent_profile?.email}</div>
                      </div>
                    </div>

                    {complaint.transaction_id && (
                      <div className="text-xs text-muted-foreground">
                        Transaction ID: {complaint.transaction_id}
                      </div>
                    )}
                  </div>
                ))}

                {complaints.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No transaction-related complaints found
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EscrowWallet;