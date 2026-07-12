import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { 
  CreditCard, 
  Check, 
  ShieldCheck, 
  X, 
  AlertCircle, 
  RefreshCw, 
  Lock,
  Sparkles,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

// Initialize stripe outside component lifecycle
const stripePromise = loadStripe((import.meta as any).env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_sample_key_unconfigured');

interface SubscriptionBillingProps {
  user: {
    id?: string;
    email?: string;
  } | null;
}

// -------------------------------------------------------------
// SECURE CHECKOUT FORM (Stripe Elements)
// -------------------------------------------------------------
function StripeCheckoutForm({ 
  clientSecret, 
  planType, 
  amount,
  onClose,
  onSuccess 
}: { 
  clientSecret: string; 
  planType: 'monthly' | 'yearly'; 
  amount: number;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setLoading(true);
    setError(null);

    const cardElement = elements.getElement(CardElement);

    if (!cardElement) {
      setError("Card input not initialized.");
      setLoading(false);
      return;
    }

    try {
      const { error: paymentError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement as any,
        },
      });

      if (paymentError) {
        setError(paymentError.message || "An unexpected transaction error occurred.");
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        onSuccess();
      } else {
        setError("Payment authorization pending or incomplete.");
      }
    } catch (err: any) {
      setError(err.message || "Payment submission failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-navy-950/80 p-4 rounded-xl border border-navy-700">
        <label className="block text-xs font-medium text-slate-400 mb-2">Card Details (Secured by Stripe)</label>
        <div className="p-3 bg-navy-900 border border-navy-700 rounded-lg text-white">
          <CardElement 
            options={{
              style: {
                base: {
                  fontSize: '14px',
                  color: '#ffffff',
                  iconColor: '#f3c052',
                  '::placeholder': {
                    color: '#94a3b8',
                  },
                },
                invalid: {
                  color: '#ef4444',
                  iconColor: '#ef4444',
                },
              },
            }}
          />
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 text-xs text-red-400 bg-red-950/20 border border-red-500/20 p-3 rounded-lg">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={!stripe || loading}
        className="w-full py-3 bg-gold-400 hover:bg-gold-500 text-navy-950 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
      >
        {loading ? (
          <>
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span>Processing Secured Transaction...</span>
          </>
        ) : (
          <>
            <Lock className="h-4 w-4" />
            <span>Authorize Payment (${(amount / 100).toFixed(2)})</span>
          </>
        )}
      </button>
    </form>
  );
}

// -------------------------------------------------------------
// HIGH-FIDELITY INTERACTIVE CHECKOUT SIMULATOR
// -------------------------------------------------------------
function SimulatedCheckoutForm({ 
  planType, 
  amount, 
  onClose,
  onSuccess 
}: { 
  planType: 'monthly' | 'yearly'; 
  amount: number;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [nameOnCard, setNameOnCard] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 16) val = val.substring(0, 16);
    // Format card with spaces: 1234 5678 1234 5678
    const formatted = val.match(/.{1,4}/g)?.join(' ') || val;
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 4) val = val.substring(0, 4);
    if (val.length > 2) {
      setExpiry(`${val.substring(0, 2)}/${val.substring(2)}`);
    } else {
      setExpiry(val);
    }
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '');
    if (val.length <= 4) setCvc(val);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Simple validation rules
    const rawCard = cardNumber.replace(/\s/g, '');
    if (rawCard.length < 16) {
      setError('Please provide a complete 16-digit credit card number.');
      return;
    }
    if (expiry.length < 5) {
      setError('Please enter expiration details (MM/YY).');
      return;
    }
    if (cvc.length < 3) {
      setError('Please provide a valid 3 or 4 digit security code.');
      return;
    }
    if (!nameOnCard.trim()) {
      setError('Please enter the full name listed on the card.');
      return;
    }

    setLoading(true);

    // Simulate 1.5s gateway response delay
    setTimeout(() => {
      setLoading(false);
      onSuccess();
    }, 1500);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-left">
      <div className="bg-navy-950/60 p-4 rounded-xl border border-navy-700/60 space-y-3">
        <div className="flex justify-between items-center text-xs font-mono text-slate-400">
          <span className="flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Sandbox Sandbox Gateway Mode
          </span>
          <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded">
            Test Card Enabled
          </span>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">Cardholder Name</label>
          <input
            type="text"
            required
            placeholder="e.g. Jean Grey"
            value={nameOnCard}
            onChange={(e) => setNameOnCard(e.target.value)}
            className="w-full bg-navy-900 border border-navy-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-gold-400"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">Card Number</label>
          <div className="relative">
            <input
              type="text"
              required
              placeholder="4111 1111 1111 1111"
              value={cardNumber}
              onChange={handleCardChange}
              className="w-full bg-navy-900 border border-navy-700 rounded-lg pl-3 pr-10 py-2 text-xs text-white focus:outline-none focus:border-gold-400 font-mono tracking-wider"
            />
            <div className="absolute right-3 top-2 text-slate-400">
              <CreditCard className="h-4 w-4" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Expiry Date</label>
            <input
              type="text"
              required
              placeholder="MM/YY"
              value={expiry}
              onChange={handleExpiryChange}
              className="w-full bg-navy-900 border border-navy-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-gold-400 font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">CVC / CVV</label>
            <input
              type="password"
              required
              placeholder="123"
              value={cvc}
              onChange={handleCvcChange}
              className="w-full bg-navy-900 border border-navy-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-gold-400 font-mono"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 text-xs text-red-400 bg-red-950/20 border border-red-500/20 p-3 rounded-lg">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-gold-400 hover:bg-gold-500 text-navy-950 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
      >
        {loading ? (
          <>
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span>Processing Payment Security Checks...</span>
          </>
        ) : (
          <>
            <Lock className="h-4 w-4" />
            <span>Confirm Simulation Payment (${(amount / 100).toFixed(2)})</span>
          </>
        )}
      </button>
    </form>
  );
}

// -------------------------------------------------------------
// MAIN BILLING SUITE COMPONENT
// -------------------------------------------------------------
export default function SubscriptionBilling({ user }: SubscriptionBillingProps) {
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly' | null>(null);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [loadingIntent, setLoadingIntent] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [isSimulated, setIsSimulated] = useState(true);
  const [amount, setAmount] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successPayment, setSuccessPayment] = useState(false);

  const handleOpenCheckout = async (planType: 'monthly' | 'yearly') => {
    setSelectedPlan(planType);
    setLoadingIntent(true);
    setErrorMessage(null);
    setClientSecret(null);
    setCheckoutModalOpen(true);
    setSuccessPayment(false);

    try {
      const response = await fetch('/api/stripe/create-subscription-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planType,
          userId: user?.id || 'anonymous_user',
          userEmail: user?.email || 'guest@edusphere.edu',
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Server rejected subscription generation request.');
      }

      setClientSecret(data.clientSecret);
      setIsSimulated(!!data.simulated);
      setAmount(data.amount || (planType === 'yearly' ? 19999 : 1999));
    } catch (err: any) {
      console.error("Subscription preparation failed:", err);
      setErrorMessage(err.message || 'Unable to start Stripe Checkout. Please verify API bindings.');
    } finally {
      setLoadingIntent(false);
    }
  };

  const handleCheckoutSuccess = () => {
    setSuccessPayment(true);
    // Reload local configuration parameters or state
    setTimeout(() => {
      setCheckoutModalOpen(false);
      window.location.search = `?session_id=elements_session_${Date.now()}&plan=${selectedPlan}&payment=success`;
    }, 2000);
  };

  const CheckIcon = () => (
    <span className="text-gold-400 mr-2.5 text-sm shrink-0">✓</span>
  );

  const CardIcon = () => (
    <CreditCard className="h-4 w-4 mr-2" />
  );

  return (
    <div className="bg-navy-950/40 border border-navy-700/60 p-8 rounded-2xl space-y-6" id="subscription-billing-container">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-gold-400" />
        <h2 className="font-serif text-lg font-bold text-white">
          Subscription Licenses & Billing Actions
        </h2>
      </div>

      {/* Grid Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
        
        {/* Monthly Plan Card */}
        <div className="bg-navy-900 border border-navy-700 rounded-2xl p-6 relative flex flex-col justify-between shadow-xl">
          <div>
            <h3 className="text-xl font-serif font-bold text-white">Monthly Plan</h3>
            <p className="text-xs text-slate-400 mt-1">Billed month-to-month, cancel anytime.</p>
            
            <div className="my-6 flex items-baseline gap-1">
              <span className="text-2xl font-sans font-semibold text-white">$</span>
              <span className="text-4xl font-serif font-bold text-white">19.99</span>
              <span className="text-xs text-slate-500 font-mono">/ mo</span>
            </div>

            <ul className="space-y-3 mb-6 text-xs text-slate-300">
              <li className="flex items-center"><CheckIcon /> Full Admin Suite Access</li>
              <li className="flex items-center"><CheckIcon /> Teacher Workload Analytics</li>
              <li className="flex items-center"><CheckIcon /> D3 Attendance Graphs</li>
              <li className="flex items-center"><CheckIcon /> Parent-Teacher Portals</li>
            </ul>
          </div>

          <button
            onClick={() => handleOpenCheckout('monthly')}
            className="w-full py-3 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold flex items-center justify-center transition cursor-pointer shadow-lg shadow-gold-400/10"
          >
            <CardIcon /> Pay Monthly ($19.99)
          </button>
        </div>

        {/* Yearly License Card */}
        <div className="bg-navy-900 border border-gold-400/40 rounded-2xl p-6 relative flex flex-col justify-between shadow-xl shadow-gold-400/5">
          <div className="absolute top-4 right-4 text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30">
            SAVE 17%
          </div>

          <div>
            <h3 className="text-xl font-serif font-bold text-white flex items-center gap-1.5">
              Yearly License
            </h3>
            <p className="text-xs text-slate-400 mt-1">Long-term school stability discount.</p>
            
            <div className="my-6 flex items-baseline gap-1">
              <span className="text-2xl font-sans font-semibold text-white">$</span>
              <span className="text-4xl font-serif font-bold text-white">199.99</span>
              <span className="text-xs text-slate-500 font-mono">/ yr</span>
            </div>

            <ul className="space-y-3 mb-6 text-xs text-slate-300">
              <li className="flex items-center"><CheckIcon /> Includes all Monthly features</li>
              <li className="flex items-center"><CheckIcon /> Priority Support response</li>
              <li className="flex items-center"><CheckIcon /> Unlimited Student records</li>
              <li className="flex items-center"><CheckIcon /> 2 Free months included</li>
            </ul>
          </div>

          <button
            onClick={() => handleOpenCheckout('yearly')}
            className="w-full py-3 bg-gradient-to-r from-teal-500 to-emerald-500 text-navy-950 hover:opacity-90 rounded-xl text-xs font-bold flex items-center justify-center transition cursor-pointer shadow-lg shadow-teal-500/15"
          >
            <CardIcon /> Pay Yearly ($199.99)
          </button>
        </div>

      </div>

      {/* SECURE STRIPE ELEMENTS OVERLAY CHECKOUT MODAL */}
      {checkoutModalOpen && (
        <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-navy-900 border border-navy-700 rounded-2xl max-w-md w-full p-6 space-y-6 shadow-2xl relative text-center">
            
            {/* Close Button */}
            <button 
              onClick={() => setCheckoutModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition"
              disabled={loadingIntent}
            >
              <X className="h-5 w-5" />
            </button>

            {successPayment ? (
              // Success Screen
              <div className="py-6 space-y-4 flex flex-col items-center">
                <div className="h-16 w-16 bg-emerald-500/20 border border-emerald-500 text-emerald-400 rounded-full flex items-center justify-center text-3xl animate-bounce">
                  ✓
                </div>
                <h3 className="text-xl font-serif font-bold text-white">Transaction Succeeded!</h3>
                <p className="text-xs text-slate-300">
                  Secure checkout complete. Initiating automatic license allocation keys and reloading the application portal...
                </p>
                <div className="flex items-center gap-2 text-xs text-emerald-400 font-mono bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
                  <Lock className="h-3.5 w-3.5" />
                  <span>Verified Secure Checkout Token</span>
                </div>
              </div>
            ) : (
              // Regular Checkout Form View
              <div className="space-y-4">
                <div className="flex justify-center mb-1">
                  <div className="h-12 w-12 bg-gold-400/10 text-gold-400 rounded-full flex items-center justify-center border border-gold-400/20">
                    <Lock className="h-6 w-6" />
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg font-serif font-bold text-white">Secure Checkout</h3>
                  <p className="text-xs text-slate-400">
                    Plan: <strong className="text-white capitalize">{selectedPlan} Subscription</strong> • Amount: <strong>${(amount / 100).toFixed(2)}</strong>
                  </p>
                </div>

                {loadingIntent ? (
                  <div className="py-8 space-y-3 flex flex-col items-center justify-center">
                    <RefreshCw className="h-8 w-8 text-gold-400 animate-spin" />
                    <p className="text-xs text-slate-400 font-mono">Connecting with Stripe security brokers...</p>
                  </div>
                ) : errorMessage ? (
                  <div className="bg-red-950/20 border border-red-500/30 p-4 rounded-xl text-left space-y-3">
                    <div className="flex gap-2 text-xs text-red-400 font-semibold items-center">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>Security Handshake Blocked</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{errorMessage}</p>
                    <button
                      onClick={() => handleOpenCheckout(selectedPlan!)}
                      className="w-full py-2 bg-navy-800 hover:bg-navy-700 text-white rounded-lg text-xs font-semibold"
                    >
                      Retry Connection
                    </button>
                  </div>
                ) : (
                  <>
                    {isSimulated ? (
                      <SimulatedCheckoutForm 
                        planType={selectedPlan!}
                        amount={amount}
                        onClose={() => setCheckoutModalOpen(false)}
                        onSuccess={handleCheckoutSuccess}
                      />
                    ) : (
                      <Elements stripe={stripePromise} options={{ clientSecret: clientSecret || undefined }}>
                        <StripeCheckoutForm 
                          clientSecret={clientSecret!}
                          planType={selectedPlan!}
                          amount={amount}
                          onClose={() => setCheckoutModalOpen(false)}
                          onSuccess={handleCheckoutSuccess}
                        />
                      </Elements>
                    )}
                  </>
                )}

                <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500 font-mono">
                  <ShieldCheck className="h-3.5 w-3.5 text-teal-500" />
                  <span>AES-256 Bit PCI-DSS Bank-Grade SSL Certified</span>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
