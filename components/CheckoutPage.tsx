// app/checkout/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { initializePaddle, Paddle } from '@paddle/paddle-js';

export default function CheckoutPage1() {
  const searchParams = useSearchParams();
  const transactionId = searchParams.get('_ptxn');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paddle, setPaddle] = useState<Paddle | undefined>();

  // Initialize Paddle instance once
  useEffect(() => {
    const initPaddle = async () => {
      try {
        console.log('Initializing Paddle...');

        const paddleInstance = await initializePaddle({
          environment: 'sandbox',
          token: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN!,
        });

        setPaddle(paddleInstance);
        console.log('✅ Paddle initialized');
      } catch (err: any) {
        console.error('❌ Failed to initialize Paddle:', err);
        setError('Failed to initialize payment system');
        setLoading(false);
      }
    };

    initPaddle();
  }, []);

  // Open checkout when transaction ID and paddle instance are ready
  useEffect(() => {
    const openCheckout = async () => {
      try {
        if (!transactionId) {
          setError('No transaction ID found in URL');
          setLoading(false);
          return;
        }

        if (!paddle) {
          console.log('Waiting for Paddle to initialize...');
          return;
        }

        console.log('Opening checkout for transaction:', transactionId);

        // Open the checkout modal with transaction ID
        paddle.Checkout.open({
          transactionId: transactionId,
        });

        setLoading(false);

      } catch (err: any) {
        console.error('❌ Error opening checkout:', err);
        setError(err.message || 'Failed to open payment portal');
        setLoading(false);
      }
    };

    openCheckout();
  }, [paddle, transactionId]);

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <h1>❌ Error</h1>
        <p style={{ color: '#d32f2f', fontSize: '16px' }}>{error}</p>
        <p style={{ marginTop: '20px' }}>
          <a href="/" style={{ color: '#1976d2', textDecoration: 'none' }}>
            Go back home
          </a>
        </p>
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'center', padding: '50px' }}>
      <h1>🔄 Loading Payment Portal...</h1>
      <p>If the payment modal doesn't appear, please refresh the page</p>
      {transactionId && (
        <p style={{ fontSize: '12px', color: '#666', marginTop: '20px' }}>
          Transaction ID: {transactionId}
        </p>
      )}
    </div>
  );
}
