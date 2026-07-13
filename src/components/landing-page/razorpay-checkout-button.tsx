'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface RazorpayCheckoutButtonProps {
  isProPlan: boolean;
  isProUser: boolean;
}

const RazorpayCheckoutButton: React.FC<
  RazorpayCheckoutButtonProps
> = ({ isProPlan, isProUser }) => {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  const loadRazorpayScript = () => {
    return new Promise<boolean>((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement('script');

      script.src =
        'https://checkout.razorpay.com/v1/checkout.js';

      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  };

  const handleFreePlan = () => {
    router.push('/dashboard');
  };

  const handleProCheckout = async () => {
    if (isProUser) {
      return;
    }

    try {
      setIsLoading(true);
      setCheckoutError('');

      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error(
          'Could not load Razorpay Checkout'
        );
      }

      const response = await fetch(
        '/api/create-checkout-session',
        {
          method: 'POST',
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        router.push('/login');
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error ||
            'Could not create Razorpay order'
        );
      }

      const options = {
        key: data.keyId,

        amount: data.amount,
        currency: data.currency,

        order_id: data.orderId,

        name: 'Cypress',
        description:
          'Cypress Pro Plan - Lifetime Access',

        prefill: {
          name: data.user?.name || '',
          email: data.user?.email || '',
          contact: data.user?.contact || '',
        },

        notes: {
          plan: 'pro',
          paymentType: 'one_time',
        },

        handler: async function (paymentResponse: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) {
          try {
            setIsLoading(true);

            const verifyResponse = await fetch(
              '/api/verify-payment',
              {
                method: 'POST',
                headers: {
                  'Content-Type':
                    'application/json',
                },
                body: JSON.stringify(
                  paymentResponse
                ),
              }
            );

            const verifyData =
              await verifyResponse.json();

            if (!verifyResponse.ok) {
              throw new Error(
                verifyData.error ||
                  'Payment verification failed'
              );
            }

            window.location.href = '/dashboard';
          } catch (error) {
            console.error(
              'Payment verification error:',
              error
            );

            setCheckoutError(
              error instanceof Error
                ? error.message
                : 'Payment verification failed'
            );

            setIsLoading(false);
          }
        },

        modal: {
          ondismiss: function () {
            setIsLoading(false);
          },
        },
      };

      const razorpayCheckout =
        new window.Razorpay(options);

      razorpayCheckout.on(
        'payment.failed',
        function (response: any) {
          console.error(
            'Razorpay payment failed:',
            response.error
          );

          setCheckoutError(
            response.error?.description ||
              'Payment failed. Please try again.'
          );

          setIsLoading(false);
        }
      );

      razorpayCheckout.open();
    } catch (error) {
      console.error('Checkout error:', error);

      setCheckoutError(
        error instanceof Error
          ? error.message
          : 'Unable to start checkout'
      );

      setIsLoading(false);
    }
  };

  const isCurrentPlan =
    isProPlan && isProUser;
    return (
      <div className="w-full">
        <Button
    variant="btn-primary"
    className="whitespace-nowrap w-full mt-4"
    disabled={isLoading || (isProPlan && isProUser)}
    onClick={
      isProPlan
        ? handleProCheckout
        : handleFreePlan
    }
  >
    {isLoading
      ? 'Processing...'
      : isProPlan && isProUser
      ? 'Current Plan'
      : isProPlan
      ? 'Go Pro'
      : 'Get Started'}
  </Button>

      {checkoutError && (
        <p className="text-xs text-red-500 mt-2 text-center">
          {checkoutError}
        </p>
      )}
    </div>
  );
};

export default RazorpayCheckoutButton;