"use client";

import CheckoutForm from "@/components/CheckoutForm";
import { Elements } from "@stripe/react-stripe-js";
import { StripeElementsOptions, loadStripe } from "@stripe/stripe-js";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = loadStripe(publishableKey || "");

const PayPage = () => {
  const [clientSecret, setClientSecret] = useState("");
  const [requestError, setRequestError] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(publishableKey));
  const { id } = useParams<{ id: string }>();
  const error = publishableKey
    ? requestError
    : "Online payments are not configured yet. Please contact the restaurant.";

  useEffect(() => {
    if (!publishableKey) return;

    let active = true;
    const makeRequest = async () => {
      try {
        const res = await fetch(`/api/create-intent/${id}`, { method: "POST" });
        const responseText = await res.text();
        let data: { message?: string; clientSecret?: string } = {};
        try {
          data = JSON.parse(responseText) as typeof data;
        } catch {
          if (res.ok) {
            throw new Error("The payment service returned an invalid response.");
          }
        }
        if (!res.ok) {
          throw new Error(
            data.message || `We couldn't prepare your payment (HTTP ${res.status}).`
          );
        }
        if (!data.clientSecret) {
          throw new Error("The payment service did not return a checkout session.");
        }
        if (active) setClientSecret(data.clientSecret);
      } catch (err) {
        if (active) {
          setRequestError(err instanceof Error ? err.message : "We couldn't prepare your payment.");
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
