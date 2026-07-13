import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@/lib/supabase/server';
import db from '@/lib/supabase/db';
import { subscriptions } from '@/lib/supabase/schema';
import { eq } from 'drizzle-orm';

export async function POST(request: Request) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = await request.json();

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing Razorpay payment details',
        },
        { status: 400 }
      );
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!secret) {
      console.error('RAZORPAY_KEY_SECRET is missing');

      return NextResponse.json(
        {
          success: false,
          error: 'Razorpay configuration missing',
        },
        { status: 500 }
      );
    }

    // Verify Razorpay signature
    const body =
      razorpay_order_id + '|' + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(body)
      .digest('hex');

    const isValid =
      expectedSignature === razorpay_signature;

    if (!isValid) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid Razorpay signature',
        },
        { status: 400 }
      );
    }

    // Get logged-in Supabase user
    const supabase = createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized',
        },
        { status: 401 }
      );
    }

    // Check existing subscription
    const existingSubscription =
      await db.query.subscriptions.findFirst({
        where: (subscription, { eq }) =>
          eq(subscription.userId, user.id),
      });

    const currentPeriodStart = new Date();
    const currentPeriodEnd = new Date('2099-12-31T23:59:59.999Z');

    const subscriptionData = {
      status: 'active' as const,

      metadata: {
        provider: 'razorpay',
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        plan: 'pro',
      },

      currentPeriodStart:
        currentPeriodStart.toISOString(),

      currentPeriodEnd:
        currentPeriodEnd.toISOString(),

      cancelAtPeriodEnd: false,
    };

    if (existingSubscription) {
      // Upgrade existing subscription
      await db
        .update(subscriptions)
        .set(subscriptionData)
        .where(
          eq(
            subscriptions.userId,
            user.id
          )
        );
    } else {
      // Create new subscription
      await db.insert(subscriptions).values({
        id: razorpay_payment_id,

        userId: user.id,

        ...subscriptionData,

        quantity: 1,
      });
    }

    console.log(
      `✅ Pro subscription activated for user ${user.id}`
    );

    return NextResponse.json({
      success: true,
      message: 'Pro Plan activated successfully',
    });
  } catch (error) {
    console.error(
      'Razorpay payment verification error:',
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: 'Payment verification failed',
      },
      { status: 500 }
    );
  }
}