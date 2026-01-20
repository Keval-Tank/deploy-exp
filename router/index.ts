import express, { Request, Response } from 'express';
import { Paddle, EventName } from '@paddle/paddle-node-sdk';

const router = express.Router();

// Initialize Paddle SDK for webhook verification
const paddle = new Paddle(process.env.PADDLE_API_KEY || '');

// IMPORTANT: Use raw body middleware to get raw request body
// This is needed for webhook signature verification
router.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  async (req: Request, res: Response) => {
    try {
      // Step 1: Extract signature and raw body
      const signature = req.headers['paddle-signature'] as string;
      const rawBody = req.body.toString();
      const webhookSecret = process.env.PADDLE_WEBHOOK_SECRET
    //   console.log("signature -> ", signature)
    //   console.log("rawBody -> ", rawBody)
    //   console.log("secret ->", webhookSecret)
      if(!webhookSecret){
        console.log("Web hook seecret noy found")
        return res.json({error : "web hook secret not found"})
      }
      if (!signature) {
        console.error('❌ No paddle-signature header found');
        return res.status(401).json({ error: 'Missing signature' });
      }

      console.log('📨 Webhook received');

      // Step 2: Verify webhook signature (ASYNC - must await)
      const isValid = await paddle.webhooks.isSignatureValid(
        rawBody,
        process.env.PADDLE_WEBHOOK_SECRET || '',
        signature
      );

      if (!isValid) {
        console.error('❌ Webhook signature verification failed');
        return res.status(401).json({ error: 'Invalid signature' });
      }

      console.log('✓ Signature verified');

      // Step 3: Parse the webhook event (ASYNC - must await)
      const event = await paddle.webhooks.unmarshal(
        rawBody,
        process.env.PADDLE_WEBHOOK_SECRET || '',
        signature
      );

      console.log('✓ Webhook parsed:', event.eventType);

      // Step 4: Handle different event types
      switch (event.eventType) {
        case EventName.TransactionCompleted:
          await handleTransactionCompleted(event.data);
          break;

        case EventName.TransactionCreated:
          await handleTransactionCreated(event.data);
          break;

        case EventName.SubscriptionUpdated:
          await handleSubscriptionUpdated(event.data);
          break;

        case EventName.SubscriptionCanceled:
          await handleSubscriptionCanceled(event.data);
          break;

        default:
          console.log('⚠️ Unhandled event type:', event.eventType);
      }

      // Step 5: Always return 200 OK to Paddle
      // (tells Paddle webhook was processed successfully)
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error('❌ Webhook error:', error);
      
      // Return 401 for verification failures
      // Return 500 for processing errors (Paddle will retry)
      const statusCode = error instanceof Error && error.message.includes('signature') 
        ? 401 
        : 500;
      
      return res.status(statusCode).json({ error: 'Webhook processing failed' });
    }
  }
);

// ============================================
// Event Handlers
// ============================================

async function handleTransactionCompleted(data: any) {
  try {
    const transactionId = data.id;
    const customerId = data.customerId;
    const amount = data.details?.totals?.total;
    const currency = data.currencyCode;

    console.log('💰 Transaction completed:', {
      transactionId,
      customerId,
      amount,
      currency,
    });

    // TODO: Implement your business logic
    // - Check for duplicates: const exists = await db.transaction.findOne({ transactionId });
    // - Save transaction to database
    // - Mark order as paid
    // - Grant user access to features
    // - Send confirmation email
    // - Update subscription status
  } catch (error) {
    console.error('Error in handleTransactionCompleted:', error);
    throw error; // Re-throw to be caught by outer handler
  }
}

async function handleTransactionCreated(data: any) {
  try {
    const transactionId = data.id;
    const customerId = data.customerId;
    const status = data.status;

    console.log('📝 Transaction created:', {
      transactionId,
      customerId,
      status,
    });

    // TODO: Implement your business logic
    // - Log transaction creation
    // - Save to database for tracking
  } catch (error) {
    console.error('Error in handleTransactionCreated:', error);
    throw error;
  }
}

// async function handleSubscriptionCreated(data: any) {
//   try {
//     const subscriptionId = data.id;
//     const customerId = data.customerId;
//     const status = data.status;
//     const planId = data.items?.?.price?.productId;

//     console.log('✅ Subscription created:', {
//       subscriptionId,
//       customerId,
//       status,
//       planId,
//     });

//     // TODO: Implement your business logic
//     // - Save subscription to database
//     // - Mark user as subscriber
//     // - Grant access to premium features
//     // - Send welcome email
//   } catch (error) {
//     console.error('Error in handleSubscriptionCreated:', error);
//     throw error;
//   }
// }

async function handleSubscriptionUpdated(data: any) {
  try {
    const subscriptionId = data.id;
    const customerId = data.customerId;
    const status = data.status;
    const scheduledChange = data.scheduledChange;

    console.log('🔄 Subscription updated:', {
      subscriptionId,
      customerId,
      status,
      scheduledChange,
    });

    // TODO: Implement your business logic
    // - Update subscription in database
    // - Handle plan upgrades/downgrades
    // - Update billing information
    // - Handle pause/resume
  } catch (error) {
    console.error('Error in handleSubscriptionUpdated:', error);
    throw error;
  }
}

async function handleSubscriptionCanceled(data: any) {
  try {
    const subscriptionId = data.id;
    const customerId = data.customerId;
    const canceledAt = data.canceledAt;

    console.log('❌ Subscription canceled:', {
      subscriptionId,
      customerId,
      canceledAt,
    });

    // TODO: Implement your business logic
    // - Mark subscription as cancelled in database
    // - Revoke premium access
    // - Send cancellation confirmation email
    // - Clean up user data if needed
  } catch (error) {
    console.error('Error in handleSubscriptionCanceled:', error);
    throw error;
  }
}

export default router;
