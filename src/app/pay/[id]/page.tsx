"use client";

import CheckoutForm from "@/components/CheckoutForm";
import { Elements } from "@stripe/react-stripe-js";
import { StripeElementsOptions, loadStripe } from "@stripe/stripe-js";
import { useEffect, useState } from "react";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = loadStripe(publishableKey || "");

const PayPage = ({ params }: { params: { id: string } }) => {
  const [clientSecret, setClientSecret] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const { id } = params;

  useEffect(() => {
    if (!publishableKey) {
      setError("Online payments are not configured yet. Please contact the restaurant.");
      setLoading(false);
      return;
    }

    let active = true;
    const makeRequest = async () => {
      try {
        const res = await fetch(`/api/create-intent/${id}`, { method: "POST" });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "We couldn't prepare your payment.");
        }
        if (!data.clientSecret) {
          throw new Error("The payment service did not return a checkout session.");
        }
        if (active) setClientSecret(data.clientSecret);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "We couldn't prepare your payment.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    makeRequest();
    return () => {
      active = false;
    };
  }, [id]);

  const options:StripeElementsOptions={
    clientSecret,
    appearance:{
      theme:"stripe"
    }
  }

  return (
    <div className="checkout-wrap">
      {loading && <p className="empty-state">Preparing secure checkout…</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {clientSecret && (
        <section className="checkout-card">
          <div>
            <span className="eyebrow">Secure checkout</span>
            <h1 className="section-heading">Complete your order</h1>
          </div>
          <Elements options={options} stripe={stripePromise}>
          <CheckoutForm />
          </Elements>
        </section>
      )}
    </div>
  );
};

export default PayPage;
