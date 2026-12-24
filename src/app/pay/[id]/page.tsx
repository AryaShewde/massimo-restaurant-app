"use client";

import CheckoutForm from "@/components/CheckoutForm";
import { CheckoutElementsProvider } from "@stripe/react-stripe-js/checkout";
import { loadStripe } from "@stripe/stripe-js";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey
  ? loadStripe(publishableKey, {
      developerTools: { assistant: { enabled: false } },
    })
  : null;

const PayPage = () => {
  const [clientSecret, setClientSecret] = useState("");
  const [requestError, setRequestError] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(publishableKey));
  const [attempt, setAttempt] = useState(0);
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const error = publishableKey
    ? requestError
    : "Online payments are not configured yet. Please contact the restaurant.";

  const options = useMemo(
    () => ({
      clientSecret,
      elementsOptions: {
        appearance: { theme: "stripe" as const },
      },
    }),
    [clientSecret]
  );

  useEffect(() => {
    if (!publishableKey) return;

    let active = true;
    const makeRequest = async () => {
      try {
        const res = await fetch(`/api/create-checkout-session/${id}`, {
          method: "POST",
        });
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
  }, [attempt, id]);

  return (
    <div className="checkout-wrap">
      {loading && <p className="empty-state">Preparing secure checkout…</p>}
      {error && (
        <div className="payment-error" role="alert">
          <p className="form-error">{error}</p>
          {publishableKey && (
            <button
              type="button"
              className="button-secondary"
              onClick={() => {
                setRequestError(null);
                setLoading(true);
                setAttempt((value) => value + 1);
              }}
              disabled={loading}
            >
              {loading ? "Trying again…" : "Try again"}
            </button>
          )}
          <button
            type="button"
            className="button-secondary"
            onClick={() => router.push("/cart")}
          >
            Return to cart
          </button>
        </div>
      )}
      {clientSecret && stripePromise && (
        <section className="checkout-card">
          <div>
            <span className="eyebrow">Secure checkout</span>
            <h1 className="section-heading">Complete your order</h1>
          </div>
          <CheckoutElementsProvider options={options} stripe={stripePromise}>
            <CheckoutForm />
          </CheckoutElementsProvider>
        </section>
      )}
    </div>
  );
};

export default PayPage;
