import { razorpay } from '@/lib/razorpay';
import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { getUserSubscriptionStatus } from '@/lib/supabase/queries';

export async function POST() {
  try {
    const supabase = createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { data: existingSubscription, error: subscriptionError } =
      await getUserSubscriptionStatus(user.id);

    if (subscriptionError) {
      console.error(
        'Subscription check error:',
        subscriptionError
      );

      return NextResponse.json(
        { error: 'Could not verify current plan' },
        { status: 500 }
      );
    }

    if (existingSubscription?.status === 'active') {
      return NextResponse.json(
        {
          error: 'You already have an active Pro Plan',
          alreadyPro: true,
        },
        { status: 403 }
      );
    }
    if (!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
      return NextResponse.json(
        { error: 'RAZORPAY_KEY_ID is missing' },
        { status: 500 }
      );
    }

    const order = await razorpay.orders.create({
      amount: 99900,
      currency: 'INR',
      receipt: `pro_${Date.now()}`,
      notes: {
        supabaseUserId: user.id,
        email: user.email || '',
        plan: 'pro',
        paymentType: 'one_time',
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,

      user: {
        name:
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          user.email?.split('@')[0] ||
          'User',

        email: user.email || '',
        contact: user.phone || '',
      },
    });
  } catch (error: any) {
    console.error('Razorpay order error:', error);

    return NextResponse.json(
      {
        error:
          error?.error?.description ||
          error?.message ||
          'Could not create Razorpay order',
      },
      { status: 500 }
    );
  }
}