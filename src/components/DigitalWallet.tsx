import React, { useState, useEffect, useCallback } from 'react';
import { Wallet, Plus, ArrowUpRight, ArrowDownLeft, CreditCard, History, ChevronDown, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import AddFundsModal from './AddFundsModal';
import CurrencySelector from './CurrencySelector';

interface WalletData {
  id: string;
  balance: number;
  currency: string;
  subscription_status?: string;
  total_commission_paid?: number;
}

interface Transaction {
  id: string;
  type: string;
  amount: number;
  description: string;
  status: string;
  created_at: string;
  commission_percentage?: number;
  original_sale_amount?: number;
  paypal_reference?: string;
}

const DigitalWallet = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddFundsModalOpen, setIsAddFundsModalOpen] = useState(false);
  const [isBalanceObfuscated, setIsBalanceObfuscated] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  useEffect(() => {
    if (user) {
      fetchWalletData();
      fetchTransactions();
      setupRealtimeSubscription();
    }
  }, [user]);

  // Hash protection system - generate 6-character hash
  const generateObfuscationHash = useCallback(() => {
    const digits = '0123456789';
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const special = '$@#%&*';
    
    return `${digits[Math.floor(Math.random() * 10)]}${digits[Math.floor(Math.random() * 10)]}${letters[Math.floor(Math.random() * 26)]}${letters[Math.floor(Math.random() * 26)]}${special[Math.floor(Math.random() * 6)]}${digits[Math.floor(Math.random() * 10)]}`;
  }, []);

  // Handle # key press for hash protection
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === '#') {
        setIsBalanceObfuscated(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  // Setup realtime subscription for wallet updates
  const setupRealtimeSubscription = useCallback(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel('wallet-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_wallets',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          if (payload.new) {
            setWallet(payload.new as WalletData);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'wallet_transactions',
          filter: `user_id=eq.${user.id}`
        },
        () => {
          fetchTransactions();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  const fetchWalletData = async () => {
    try {
      const { data, error } = await supabase
        .from('user_wallets')
        .select('*')
        .eq('user_id', user?.id)
        .single();

      if (error) {
        console.error('Error fetching wallet:', error);
        return;
      }

      setWallet(data);
    } catch (error) {
      console.error('Error fetching wallet:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      const { data, error } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) {
        console.error('Error fetching transactions:', error);
        return;
      }

      setTransactions(data || []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleAddFundsSuccess = async (amount: number) => {
    if (wallet && user) {
      try {
        const previousBalance = wallet.balance;
        const newBalance = previousBalance + amount;

        // Update wallet balance
        const { error: walletError } = await supabase
          .from('user_wallets')
          .update({ balance: newBalance })
          .eq('id', wallet.id);

        if (walletError) throw walletError;

        // Log the transaction
        await supabase.rpc('log_wallet_transaction', {
          p_user_id: user.id,
          p_wallet_id: wallet.id,
          p_action_type: 'deposit',
          p_amount: amount,
          p_previous_balance: previousBalance,
          p_new_balance: newBalance,
          p_description: 'Card Payment - Funds Added',
          p_transaction_reference: `DEPOSIT-${Date.now()}`,
          p_created_by: user.id
        });

        // Insert transaction record
        await supabase
          .from('wallet_transactions')
          .insert({
            user_id: user.id,
            type: 'deposit',
            amount: amount,
            description: 'Card Payment - Funds Added',
            status: 'completed'
          });

        toast({
          title: "Funds Added Successfully",
          description: `$${amount.toFixed(2)} has been added to your wallet.`,
        });

      } catch (error) {
        console.error('Error adding funds:', error);
        toast({
          title: "Error",
          description: "Failed to add funds. Please try again.",
          variant: "destructive"
        });
      }
    }
    
    setIsAddFundsModalOpen(false);
  };

  const handleWithdraw = async () => {
    if (!wallet || !user) return;

    const amount = parseFloat(prompt('Enter withdrawal amount:') || '0');
    
    if (amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid withdrawal amount.",
        variant: "destructive"
      });
      return;
    }

    if (amount > wallet.balance) {
      toast({
        title: "Insufficient Funds",
        description: "You don't have enough balance for this withdrawal.",
        variant: "destructive"
      });
      return;
    }

    setIsWithdrawing(true);

    try {
      const previousBalance = wallet.balance;
      const newBalance = previousBalance - amount;

      // Update wallet balance
      const { error: walletError } = await supabase
        .from('user_wallets')
        .update({ balance: newBalance })
        .eq('id', wallet.id);

      if (walletError) throw walletError;

      // Log the transaction
      await supabase.rpc('log_wallet_transaction', {
        p_user_id: user.id,
        p_wallet_id: wallet.id,
        p_action_type: 'withdrawal',
        p_amount: amount,
        p_previous_balance: previousBalance,
        p_new_balance: newBalance,
        p_description: 'Withdrawal to Bank Account',
        p_transaction_reference: `WITHDRAW-${Date.now()}`,
        p_created_by: user.id
      });

      // Insert transaction record
      await supabase
        .from('wallet_transactions')
        .insert({
          user_id: user.id,
          type: 'withdrawal',
          amount: amount,
          description: 'Withdrawal to Bank Account',
          status: 'completed'
        });

      toast({
        title: "Withdrawal Successful",
        description: `$${amount.toFixed(2)} has been withdrawn from your wallet.`,
      });

    } catch (error) {
      console.error('Error withdrawing funds:', error);
      toast({
        title: "Withdrawal Failed",
        description: "Failed to process withdrawal. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsWithdrawing(false);
    }
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'deposit':
      case 'reward':
        return <ArrowDownLeft className="h-4 w-4 text-green-600" />;
      case 'withdrawal':
      case 'purchase':
      case 'commission':
        return <ArrowUpRight className="h-4 w-4 text-red-600" />;
      case 'subscription':
        return <CreditCard className="h-4 w-4 text-blue-600" />;
      default:
        return <Wallet className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'pending':
      case 'pending_verification':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTransactionDescription = (transaction: Transaction) => {
    if (transaction.type === 'commission' && transaction.commission_percentage) {
      return `Commission (${transaction.commission_percentage}%) - Sale: $${transaction.original_sale_amount}`;
    }
    if (transaction.type === 'subscription') {
      return 'Professional Bidder Subscription';
    }
    return transaction.description || transaction.type;
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 rounded-lg mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Wallet Balance with Currency Selector */}
      <Card className="bg-bidbreed-brand-green text-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-green-100 text-sm">Available Balance</p>
              <div className="text-3xl font-bold flex items-center gap-2">
                {isBalanceObfuscated ? (
                  <span className="font-mono tracking-wider">
                    {generateObfuscationHash()}
                  </span>
                ) : (
                  <CurrencySelector 
                    amount={wallet?.balance || 0}
                    onCurrencyChange={(currency) => {
                      if (wallet) {
                        setWallet({ ...wallet, currency });
                      }
                    }}
                  />
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-green-200 hover:bg-green-600 h-8 w-8"
                  onClick={() => setIsBalanceObfuscated(!isBalanceObfuscated)}
                >
                  {isBalanceObfuscated ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </Button>
              </div>
              <p className="text-green-100 text-sm">{wallet?.currency || 'USD'}</p>
              <p className="text-green-200 text-xs">Press # to toggle balance visibility</p>
            </div>
            <div className="flex items-center gap-2">
              <Wallet className="h-8 w-8 text-green-200" />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-white hover:bg-green-600">
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setIsAddFundsModalOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Funds
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Account Status Cards */}
      <div className="grid grid-cols-1 gap-3">
        {profile?.account_type === 'bidder' && (
          <Card className="bg-blue-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-blue-900">Bidder Subscription</p>
                  <p className="text-sm text-blue-700">
                    Status: {wallet?.subscription_status || 'Inactive'}
                  </p>
                </div>
                <Badge className="bg-blue-100 text-blue-800">$100/month</Badge>
              </div>
            </CardContent>
          </Card>
        )}

        {profile?.account_type === 'breeder' && wallet?.total_commission_paid && (
          <Card className="bg-green-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-green-900">Total Commission Paid</p>
                  <p className="text-sm text-green-700">10% on all sales</p>
                </div>
                <Badge className="bg-green-100 text-green-800">
                  ${wallet.total_commission_paid.toFixed(2)}
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <Button 
          onClick={() => setIsAddFundsModalOpen(true)}
          className="flex items-center gap-2 bg-bidbreed-purple hover:bg-bidbreed-deep-purple"
        >
          <Plus className="h-4 w-4" />
          Add Funds
        </Button>
        <Button 
          variant="outline" 
          className="flex items-center gap-2"
          onClick={handleWithdraw}
          disabled={isWithdrawing || !wallet || wallet.balance <= 0}
        >
          <CreditCard className="h-4 w-4" />
          {isWithdrawing ? 'Processing...' : 'Withdraw'}
        </Button>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Recent Transactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No transactions yet</p>
          ) : (
            <div className="space-y-3">
              {transactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    {getTransactionIcon(transaction.type)}
                    <div>
                      <p className="font-medium text-sm">
                        {formatTransactionDescription(transaction)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(transaction.created_at).toLocaleDateString()}
                      </p>
                      {transaction.paypal_reference && (
                        <p className="text-xs text-blue-600">
                          PayPal: {transaction.paypal_reference}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold text-sm ${
                      transaction.type === 'deposit' || transaction.type === 'reward' 
                        ? 'text-green-600' 
                        : 'text-red-600'
                    }`}>
                      {transaction.type === 'deposit' || transaction.type === 'reward' ? '+' : '-'}
                      ${transaction.amount}
                    </p>
                    <Badge className={getStatusColor(transaction.status)}>
                      {transaction.status.replace('_', ' ')}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AddFundsModal
        isOpen={isAddFundsModalOpen}
        onClose={() => setIsAddFundsModalOpen(false)}
        onSuccess={handleAddFundsSuccess}
      />
    </div>
  );
};

export default DigitalWallet;
