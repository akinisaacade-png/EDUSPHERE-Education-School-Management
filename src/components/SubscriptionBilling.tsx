import React, { useState } from 'react';

interface SubscriptionBillingProps {
  user: {
    id?: string;
    email?: string;
  } | null;
}

export default function SubscriptionBilling({ user }: SubscriptionBillingProps) {
  const [loadingPlan, setLoadingPlan] = useState<'monthly' | 'yearly' | null>(null);

  const handleSubscribe = async (planType: 'monthly' | 'yearly') => {
    setLoadingPlan(planType);
    
    try {
      // Use configured backend URL, or fall back to current location origin for full-stack compatibility
      const backendUrl = (import.meta as any).env.VITE_API_BACKEND_URL || window.location.origin;
      
      const response = await fetch(`${backendUrl}/api/checkout/create-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planType: planType,
          userId: user?.id || 'guest_user',
          userEmail: user?.email || '',
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Server rejected request');

      // Check if it's a simulated checkout or real Stripe Checkout
      if (data.simulated && data.url) {
        window.location.href = data.url;
      } else if (data.url) {
        // Handover the interface window to Stripe's global routing payment pages
        window.location.href = data.url; 
      } else {
        throw new Error('No checkout URL received from the gateway backend.');
      }

    } catch (error: any) {
      console.error("Stripe Connection Failure:", error);
      alert(`Connection Error: ${error.message}`);
    } finally {
      setLoadingPlan(null);
    }
  };

  const CheckIcon = () => <span style={{ color: '#F1C40F', marginRight: '10px' }}>✓</span>;

  return (
    <div style={styles.container}>
      <h2 style={styles.headerTitle}>🚀 Subscription Licenses & Billing Actions</h2>

      <div style={styles.gridContainer}>
        {/* Monthly Plan Card */}
        <div style={styles.card}>
          <h3 style={styles.planTitle}>Monthly Plan</h3>
          <p style={styles.planSubtitle}>Billed month-to-month, cancel anytime.</p>
          <div style={styles.priceContainer}>
            <span style={styles.currencySymbol}>$</span><span style={styles.priceAmount}>19.99</span><span style={styles.pricePeriod}>/ mo</span>
          </div>
          <ul style={styles.featureList}>
            <li><CheckIcon /> Full Admin Suite Access</li>
            <li><CheckIcon /> Teacher Workload Analytics</li>
            <li><CheckIcon /> D3 Attendance Graphs</li>
            <li><CheckIcon /> Parent-Teacher Portals</li>
          </ul>
          <button 
            disabled={loadingPlan !== null} 
            onClick={() => handleSubscribe('monthly')} 
            style={styles.monthlyButton}
          >
            💳 {loadingPlan === 'monthly' ? 'Connecting to Stripe...' : 'Pay Monthly ($19.99)'}
          </button>
        </div>

        {/* Yearly License Card */}
        <div style={{ ...styles.card, borderColor: '#064e3b' }}>
          <div style={styles.activeBadge}>CURRENTLY ACTIVE</div>
          <h3 style={styles.planTitle}>Yearly License</h3>
          <p style={styles.planSubtitle}>Long-term school stability discount.</p>
          <div style={styles.priceContainer}>
            <span style={styles.currencySymbol}>$</span><span style={styles.priceAmount}>199.99</span><span style={styles.pricePeriod}>/ yr</span>
          </div>
          <ul style={styles.featureList}>
            <li><CheckIcon /> Includes all Monthly features</li>
            <li><CheckIcon /> Priority Support response</li>
            <li><CheckIcon /> Unlimited Student records</li>
            <li><CheckIcon /> 2 Free months included</li>
          </ul>
          <button 
            disabled={loadingPlan !== null} 
            onClick={() => handleSubscribe('yearly')} 
            style={styles.yearlyButton}
          >
            💳 {loadingPlan === 'yearly' ? 'Connecting to Stripe...' : 'Renew Yearly Subscription'}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { backgroundColor: '#050b14', padding: '40px 20px', minHeight: '100vh', fontFamily: 'sans-serif', color: '#ffffff' },
  headerTitle: { fontSize: '22px', fontWeight: '700', marginBottom: '30px' },
  gridContainer: { display: 'flex', flexWrap: 'wrap', gap: '24px' },
  card: { backgroundColor: '#0a1220', border: '1px solid #1e293b', borderRadius: '16px', padding: '32px', width: '400px', position: 'relative', display: 'flex', flexDirection: 'column' },
  activeBadge: { position: 'absolute', top: '24px', right: '24px', border: '1px solid #059669', color: '#34d399', fontSize: '11px', padding: '4px 8px', borderRadius: '6px' },
  planTitle: { fontSize: '24px', fontWeight: '700', margin: '0' },
  planSubtitle: { fontSize: '14px', color: '#94a3b8', margin: '4px 0 24px 0' },
  priceContainer: { display: 'flex', alignItems: 'baseline', marginBottom: '24px' },
  currencySymbol: { fontSize: '24px', fontWeight: '600' },
  priceAmount: { fontSize: '44px', fontWeight: '800', margin: '0 4px' },
  pricePeriod: { fontSize: '14px', color: '#64748b' },
  featureList: { listStyleType: 'none', padding: 0, margin: '0 0 32px 0', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px', flexGrow: 1 },
  monthlyButton: { backgroundColor: '#f3c052', color: '#050b14', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', opacity: '1' },
  yearlyButton: { backgroundColor: 'transparent', color: '#10b981', border: '1px solid #065f46', borderRadius: '12px', padding: '14px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' }
};
