import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';

import db from '@/lib/supabase/db';
import { subscriptions } from '@/lib/supabase/schema';

export async function POST(request: Request) {
  try {
    const webhookSecret =
      process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error(
        'RAZORPAY_WEBHOOK_SECRET is missing'
      );

      return NextResponse.json(
        { error: 'Webhook configuration missing' },
        { status: 500 }
      );
    }

    const rawBody = await request.text();

    const razorpaySignature = request.headers.get(
      'x-razorpay-signature'
    );

    if (!razorpaySignature) {
      return NextResponse.json(
        { error: 'Webhook signature missing' },
        { status: 400 }
      );
    }

    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    const expectedBuffer = Buffer.from(
      expectedSignature,
      'hex'
    );

    const receivedBuffer = Buffer.from(
      razorpaySignature,
      'hex'
    );

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(
        expectedBuffer,
        receivedBuffer
      )
    ) {
      console.error('Invalid Razorpay webhook signature');

      return NextResponse.json(
        { error: 'Invalid webhook signature' },
        { status: 400 }
      );
    }

    const event = JSON.parse(rawBody);

    if (event.event !== 'order.paid') {
      return NextResponse.json({
        received: true,
        ignored: true,
      });
    }

    const order = event.payload?.order?.entity;
    const payment = event.payload?.payment?.entity;

    if (!order || !payment) {
      return NextResponse.json(
        { error: 'Invalid webhook payload' },
        { status: 400 }
      );
    }

    const userId =
      order.notes?.supabaseUserId;

    if (!userId) {
      console.error(
        'Supabase user ID missing from Razorpay order notes'
      );

      return NextResponse.json(
        { error: 'User ID missing' },
        { status: 400 }
      );
    }

    if (
      order.amount !== 99900 ||
      order.currency !== 'INR'
    ) {
      console.error('Invalid Razorpay order details', {
        amount: order.amount,
        currency: order.currency,
      });

      return NextResponse.json(
        { error: 'Invalid order details' },
        { status: 400 }
      );
    }

    if (
      order.status !== 'paid' ||
      payment.status !== 'captured'
    ) {
      return NextResponse.json(
        { error: 'Payment is not captured' },
        { status: 400 }
      );
    }

    const existingSubscription =
      await db.query.subscriptions.findFirst({
        where: (subscription, { eq }) =>
          eq(subscription.userId, userId),
      });

    const currentPeriodStart = new Date();

    const currentPeriodEnd = new Date(
      '2099-12-31T23:59:59.999Z'
    );

    const subscriptionData = {
      status: 'active' as const,

      metadata: {
        provider: 'razorpay',
        razorpayOrderId: order.id,
        razorpayPaymentId: payment.id,
        plan: 'pro',
        paymentType: 'one_time',
        source: 'webhook',
      },

      currentPeriodStart:
        currentPeriodStart.toISOString(),

      currentPeriodEnd:
        currentPeriodEnd.toISOString(),

      cancelAtPeriodEnd: false,
    };

    if (existingSubscription) {
      const metadata =
        existingSubscription.metadata as
          | Record<string, unknown>
          | null;

      if (
        metadata?.razorpayPaymentId === payment.id &&
        existingSubscription.status === 'active'
      ) {
        return NextResponse.json({
          received: true,
          duplicate: true,
        });
      }

      await db
        .update(subscriptions)
        .set(subscriptionData)
        .where(
          eq(subscriptions.userId, userId)
        );
    } else {
      await db.insert(subscriptions).values({
        id: payment.id,
        userId,
        ...subscriptionData,
        quantity: 1,
      });
    }

    console.log(
      `Razorpay webhook activated Pro for user ${userId}`
    );

    return NextResponse.json({
      received: true,
      success: true,
    });
  } catch (error) {
    console.error(
      'Razorpay webhook error:',
      error
    );

    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}