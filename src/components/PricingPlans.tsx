import React, { useState } from 'react';

const PUBLISHABLE_KEY = 'pk_live_Y8I4kIWBXPdQIfZ2tthPIFwV00DlqCjZva';

interface PricingPlansProps {
  userEmail?: string;
}

export default function PricingPlans({ userEmail = 'student@edusphere.academy' }: PricingPlansProps) {
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (planType: 'monthly' | 'yearly') => {
    setLoading(true);
    try {
      const apiBase = (import.meta as any).env?.VITE_API_URL || '';
      let response = await fetch(`${apiBase}/api/stripe/create-checkout-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          planType,
          userEmail,
        }),
      });

      if (!response.ok) {
        response = await fetch('/api/stripe/create-checkout-session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            planType,
            userEmail,
          }),
        });
      }

      const data = await response.json();

      if (data.url) {
        // Redirect user to Stripe Hosted Checkout
        window.location.href = data.url;
      } else {
        alert('Failed to initiate Stripe session: ' + (data.error || 'Unknown error'));
      }
    } catch (err) {
      console.error('Error during checkout redirection:', err);
      alert('An error occurred while connecting to the checkout gateway.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1 style={{ textAlign: 'center' }}>EDUSPHERE MANAGEMENT ACADEMY</h1>
      <p style={{ textAlign: 'center', color: '#666' }}>
        Select a membership plan to unlock full academy access.
      </p>

      <div style={{ display: 'flex', gap: '2rem', marginTop: '2rem', justifyContent: 'center' }}>
        {/* Monthly Plan Card */}
        <div style={{
          border: '1px solid #ccc',
          borderRadius: '8px',
          padding: '1.5rem',
          flex: '1',
          textAlign: 'center'
        }}>
          <h2>Monthly Pass</h2>
          <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>$19.99 <span style={{ fontSize: '1rem' }}>/mo</span></p>
          <ul style={{ listStyle: 'none', padding: 0, margin: '1.5rem 0' }}>
            <li>✓ Full Course Access</li>
            <li>✓ Academy Community</li>
            <li>✓ Monthly Renewal</li>
          </ul>
          <button
            onClick={() => handleSubscribe('monthly')}
            disabled={loading}
            style={{
              backgroundColor: '#635BFF',
              color: '#fff',
              border: 'none',
              padding: '0.75rem 1.5rem',
              borderRadius: '4px',
              fontSize: '1rem',
              cursor: 'pointer',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Processing...' : 'Subscribe Monthly'}
          </button>
        </div>

        {/* Yearly Plan Card */}
        <div style={{
          border: '2px solid #635BFF',
          borderRadius: '8px',
          padding: '1.5rem',
          flex: '1',
          textAlign: 'center',
          position: 'relative'
        }}>
          <span style={{
            position: 'absolute',
            top: '-12px',
            right: '20px',
            backgroundColor: '#635BFF',
            color: '#fff',
            padding: '2px 10px',
            borderRadius: '12px',
            fontSize: '0.8rem'
          }}>SAVE 16%</span>
          <h2>Annual Pass</h2>
          <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>$199.99 <span style={{ fontSize: '1rem' }}>/yr</span></p>
          <ul style={{ listStyle: 'none', padding: 0, margin: '1.5rem 0' }}>
            <li>✓ Full Course Access</li>
            <li>✓ Academy Community</li>
            <li>✓ Priority Support</li>
          </ul>
          <button
            onClick={() => handleSubscribe('yearly')}
            disabled={loading}
            style={{
              backgroundColor: '#635BFF',
              color: '#fff',
              border: 'none',
              padding: '0.75rem 1.5rem',
              borderRadius: '4px',
              fontSize: '1rem',
              cursor: 'pointer',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Processing...' : 'Subscribe Yearly'}
          </button>
        </div>
      </div>
    </div>
  );
}
