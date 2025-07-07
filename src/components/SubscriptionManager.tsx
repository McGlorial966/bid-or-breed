
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Calendar, CreditCard, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import PayPalSubscriptionButton from './PayPalSubscriptionButton';

interface Subscription {
  id: string;
  status: string;
  amount: number;
  currency: string;
  subscription_type: string;
  next_billing_date: string | null;
  paypal_transaction_id: string | null;
}

const SubscriptionManager = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user && profile?.account_type === 'bidder') {
      fetchSubscription();
    } else {
      setIsLoading(false);
    }
  }, [user, profile]);

  const fetchSubscription = async () => {
    try {
      const { data, error } = await (supabase as any)
        .from('subscriptions')
        .select('*')
        .eq('user_id', user?.id)
        .eq('subscription_type', 'bidder_monthly')
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching subscription:', error);
        return;
      }

      setSubscription(data as Subscription);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubscriptionSuccess = async (subscriptionId: string) => {
    try {
      const { data, error } = await (supabase as any)
        .from('subscriptions')
        .upsert({
          user_id: user?.id,
          status: 'active',
          amount: 100.00,
          currency: 'USD',
          subscription_type: 'bidder_monthly',
          paypal_transaction_id: subscriptionId,
          next_billing_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        })
        .select()
        .single();

      if (error) {
        console.error('Error updating subscription:', error);
        toast({
          title: "Error",
          description: "Failed to update subscription. Please contact support.",
          variant: "destructive"
        });
        return;
      }

      setSubscription(data as Subscription);
      toast({
        title: "Subscription Activated!",
        description: "Your Professional Bidder subscription is now active.",
      });
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'pending_verification':
        return 'bg-yellow-100 text-yellow-800';
      case 'expired':
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (profile?.account_type !== 'bidder') {
    return null;
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Professional Bidder Subscription
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!subscription || subscription.status === 'inactive' ? (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Your Professional Bidder subscription is inactive. Subscribe for $100/month to access bidder features.
            </AlertDescription>
          </Alert>
        ) : (
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Subscription Status</p>
              <p className="text-sm text-gray-600">$100/month</p>
            </div>
            <Badge className={getStatusColor(subscription.status)}>
              {subscription.status.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>
        )}

        {subscription?.next_billing_date && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="h-4 w-4" />
            Next billing: {new Date(subscription.next_billing_date).toLocaleDateString()}
          </div>
        )}

        {(!subscription || subscription.status !== 'active') && (
          <div className="space-y-4">
            <div className="text-sm text-gray-700 bg-blue-50 p-3 rounded">
              <p><strong>Professional Bidder Benefits:</strong></p>
              <ul className="list-disc list-inside mt-1 space-y-1">
                <li>Create auction listings</li>
                <li>Advanced bidding tools</li>
                <li>Business analytics dashboard</li>
                <li>Priority customer support</li>
              </ul>
            </div>
            
            <PayPalSubscriptionButton 
              onSuccess={handleSubscriptionSuccess}
              disabled={subscription?.status === 'active'}
            />
          </div>
        )}

        {subscription?.status === 'active' && (
          <div className="text-xs text-gray-500 bg-green-50 p-3 rounded">
            <p><strong>Your subscription is active!</strong></p>
            <p>You have full access to all Professional Bidder features.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SubscriptionManager;
