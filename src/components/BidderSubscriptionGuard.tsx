import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lock, CreditCard, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';

interface SubscriptionStatus {
  hasActiveSubscription: boolean;
  subscriptionType: string | null;
  status: string | null;
  expiresAt: string | null;
}

interface BidderSubscriptionGuardProps {
  children: React.ReactNode;
}

const BidderSubscriptionGuard: React.FC<BidderSubscriptionGuardProps> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    const checkSubscription = async () => {
      setIsLoading(true);
      
      try {
        // Check for active subscription in subscriptions table
        const { data: subscription, error } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', user.id)
          .eq('status', 'active')
          .single();

        if (error && error.code !== 'PGRST116') {
          console.error('Error checking subscription:', error);
        }

        // Also check wallet subscription status
        const { data: wallet } = await supabase
          .from('user_wallets')
          .select('subscription_status, subscription_expires_at')
          .eq('user_id', user.id)
          .single();

        const hasActiveSubscription = 
          (subscription && subscription.status === 'active') ||
          (wallet?.subscription_status === 'active');

        const expiresAt = subscription?.next_billing_date || wallet?.subscription_expires_at;

        setSubscriptionStatus({
          hasActiveSubscription,
          subscriptionType: subscription?.subscription_type || null,
          status: subscription?.status || wallet?.subscription_status || null,
          expiresAt
        });
      } catch (error) {
        console.error('Error checking subscription:', error);
        setSubscriptionStatus({
          hasActiveSubscription: false,
          subscriptionType: null,
          status: null,
          expiresAt: null
        });
      } finally {
        setIsLoading(false);
      }
    };

    checkSubscription();
  }, [user?.id]);

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-md mx-auto">
          <CardHeader className="text-center">
            <Lock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <CardTitle>Login Required</CardTitle>
            <CardDescription>
              Please sign in to access the Bidder Dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={() => navigate('/login')}>
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (!subscriptionStatus?.hasActiveSubscription) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
              <CreditCard className="h-8 w-8 text-amber-600 dark:text-amber-400" />
            </div>
            <CardTitle className="text-2xl">Subscription Required</CardTitle>
            <CardDescription className="text-base mt-2">
              To access the Bidder Dashboard and participate in auctions, you need an active subscription.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Benefits List */}
            <div className="bg-muted/50 rounded-lg p-4">
              <h3 className="font-semibold mb-3">Bidder Subscription Benefits:</h3>
              <ul className="space-y-2">
                {[
                  'Participate in all live auctions',
                  'Access to bidding history and analytics',
                  'Real-time bid notifications',
                  'Priority customer support',
                  'Watchlist and saved searches'
                ].map((benefit, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Pricing */}
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg font-semibold">Monthly Subscription</span>
                <Badge variant="secondary">Most Popular</Badge>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold">$100</span>
                <span className="text-muted-foreground">/month</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Cancel anytime. No hidden fees.
              </p>
            </div>

            {/* Status Message */}
            {subscriptionStatus?.status === 'pending' && (
              <div className="flex items-center gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                <Clock className="h-5 w-5 text-yellow-600" />
                <span className="text-sm text-yellow-800 dark:text-yellow-200">
                  Your subscription is pending verification. Please wait while we process your payment.
                </span>
              </div>
            )}

            {subscriptionStatus?.status === 'expired' && (
              <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                <span className="text-sm text-red-800 dark:text-red-200">
                  Your subscription has expired. Please renew to continue using bidder features.
                </span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                className="flex-1" 
                size="lg"
                onClick={() => navigate('/profile', { state: { openSubscription: true } })}
              >
                <CreditCard className="mr-2 h-4 w-4" />
                Subscribe Now
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => navigate('/auctions')}
              >
                Browse Auctions
              </Button>
            </div>

            <p className="text-xs text-center text-muted-foreground">
              By subscribing, you agree to our Terms of Service and Privacy Policy
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // User has active subscription - render children
  return <>{children}</>;
};

export default BidderSubscriptionGuard;
