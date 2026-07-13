'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';

import { Button } from '../ui/button';
import Loader from './Loader';
import { useSubscriptionModal } from '@/lib/providers/subscription-modal-provider';
import { useSupabaseUser } from '@/lib/providers/supabase-user-provider';
import { useToast } from '../ui/use-toast';
import { ProductWirhPrice } from '@/lib/supabase/supabase.types';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface SubscriptionModalProps {
  products: ProductWirhPrice[];
}

const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  products,
}) => {
  const { open, setOpen } = useSubscriptionModal();
  const { toast } = useToast();
  const { subscription, user } = useSupabaseUser();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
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

  const onClickContinue = async () => {
    try {
      setIsLoading(true);
      if (!user) {
        toast({
          title: 'You must be logged in',
        });
        return;
      }

      if (subscription?.status === 'active') {
        toast({
          title: 'Already on a paid plan',
        });
        return;
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast({
          title: 'Could not load Razorpay Checkout',
          variant: 'destructive',
        });
        return;
      }

      const response = await fetch(
        '/api/create-checkout-session',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            metadata: {
              plan: 'pro',
            },
          }),
        }
      );

      const data = await response.json();
      if (response.status === 401) {
        router.push('/login');
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error || 'Could not create Razorpay order'
        );
      }

      const options = {
        key: data.keyId,
        order_id: data.orderId,
        amount: data.amount,
        currency: data.currency,
        name: 'Cypress',
        description: 'Cypress Pro Plan',
        prefill: {
          name: data.user?.name || '',
          email: data.user?.email || '',
          contact: data.user?.contact || '',
        },

        notes: {
          plan: 'pro',
        },

        handler: async function (razorpayResponse: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) {
          try {
            const verifyResponse = await fetch(
              '/api/verify-payment',
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },

                body: JSON.stringify({
                  razorpay_payment_id:
                    razorpayResponse.razorpay_payment_id,

                  razorpay_order_id:
                    razorpayResponse.razorpay_order_id,

                  razorpay_signature:
                    razorpayResponse.razorpay_signature,
                }),
              }
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok) {
              throw new Error(
                verifyData.error ||
                  'Payment verification failed'
              );
            }

            toast({
              title: 'Payment successful! Pro plan activated.',
            });

            setOpen(false);
            router.push('/dashboard');
            router.refresh();
          } catch (error) {
            console.error(
              'Payment verification error:',
              error
            );

            toast({
              title: 'Payment verification failed',
              variant: 'destructive',
            });
          }
        },

        modal: {
          ondismiss: function () {
            setIsLoading(false);
          },
        },

        theme: {},
      };

      const razorpayCheckout = new window.Razorpay(options);

      razorpayCheckout.on(
        'payment.failed',
        function (response: any) {
          console.error(
            'Razorpay payment failed:',
            response.error
          );

          toast({
            title:
              response.error?.description ||
              'Payment failed. Please try again.',
            variant: 'destructive',
          });

          setIsLoading(false);
        }
      );

      razorpayCheckout.open();
    } catch (error) {
      console.error('Razorpay checkout error:', error);

      toast({
        title: 'Oops! Something went wrong.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      {subscription?.status === 'active' ? (
        <DialogContent>
          Already on a paid plan!
        </DialogContent>
      ) : (
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Upgrade to a Pro Plan
            </DialogTitle>
          </DialogHeader>

          <DialogDescription>
            To access Pro features you need to have a paid
            plan.
          </DialogDescription>

          <div
            className="
              flex
              justify-between
              items-center
            "
          >
            <b className="text-3xl text-foreground">
              ₹999
              <small className="text-sm">
                {' '}
                / one-time
              </small>
            </b>

            <Button
              onClick={onClickContinue}
              disabled={isLoading}
            >
              {isLoading ? <Loader /> : 'Upgrade ✨'}
            </Button>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
};

export default SubscriptionModal;