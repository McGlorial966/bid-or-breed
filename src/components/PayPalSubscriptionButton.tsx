
import React, { useEffect, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';

interface PayPalSubscriptionButtonProps {
  onSuccess?: (subscriptionId: string) => void;
  disabled?: boolean;
}

const PayPalSubscriptionButton: React.FC<PayPalSubscriptionButtonProps> = ({ 
  onSuccess, 
  disabled 
}) => {
  const { toast } = useToast();
  const paypalRef = useRef<HTMLDivElement>(null);
  const scriptLoadedRef = useRef(false);

  useEffect(() => {
    const loadPayPalScript = () => {
      if (scriptLoadedRef.current || disabled) return;

      const script = document.createElement('script');
      script.src = 'https://www.paypal.com/sdk/js?client-id=AWP5JhbjCwgm8rVapzEnVIepctsVTk8r4xUzwfBgJBlUPpH7hdyZakb_lvv8vCkJscR-L5Q780fGCCnv&vault=true&intent=subscription';
      script.setAttribute('data-sdk-integration-source', 'button-factory');
      
      script.onload = () => {
        if (window.paypal && paypalRef.current) {
          window.paypal.Buttons({
            style: {
              shape: 'rect',
              color: 'gold',
              layout: 'vertical',
              label: 'subscribe'
            },
            createSubscription: function(data: any, actions: any) {
              return actions.subscription.create({
                plan_id: 'P-63Y60648WN402863GNBT4AGA'
              });
            },
            onApprove: function(data: any, actions: any) {
              toast({
                title: "Subscription Successful!",
                description: `Subscription ID: ${data.subscriptionID}`,
              });
              alert(data.subscriptionID);
              if (onSuccess) {
                onSuccess(data.subscriptionID);
              }
            },
            onError: function(err: any) {
              console.error('PayPal error:', err);
              toast({
                title: "Payment Error",
                description: "There was an error processing your subscription. Please try again.",
                variant: "destructive"
              });
            },
            onCancel: function(data: any) {
              toast({
                title: "Payment Cancelled",
                description: "Your subscription was cancelled.",
                variant: "destructive"
              });
            }
          }).render(paypalRef.current);
        }
      };

      script.onerror = () => {
        toast({
          title: "PayPal Error",
          description: "Failed to load PayPal. Please refresh and try again.",
          variant: "destructive"
        });
      };

      document.head.appendChild(script);
      scriptLoadedRef.current = true;
    };

    loadPayPalScript();

    return () => {
      // Cleanup if needed
    };
  }, [disabled, onSuccess, toast]);

  if (disabled) {
    return (
      <div className="bg-gray-100 p-4 rounded-lg text-center">
        <p className="text-gray-600">PayPal subscription loading...</p>
      </div>
    );
  }

  return (
    <div 
      ref={paypalRef} 
      id="paypal-button-container-P-63Y60648WN402863GNBT4AGA"
      className="w-full"
    />
  );
};

// Extend window interface for PayPal
declare global {
  interface Window {
    paypal?: any;
  }
}

export default PayPalSubscriptionButton;
