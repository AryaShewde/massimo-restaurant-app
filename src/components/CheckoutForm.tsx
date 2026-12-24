"use client";

import {
  ContactDetailsElement,
  PaymentElement,
  useCheckoutElements,
} from "@stripe/react-stripe-js/checkout";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AddressForm from "./AddressForm";

const CheckoutForm = () => {
  const checkoutState = useCheckoutElements();
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (checkoutState.type === "loading") {
    return <p className="empty-state">Loading secure payment form…</p>;
  }

  if (checkoutState.type === "error") {
    return (
      <p className="form-error" role="alert">
        {checkoutState.error.message}
      </p>
    );
  }

  const { checkout } = checkoutState;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    const returnUrl = `${window.location.origin}/success?session_id=${encodeURIComponent(checkout.id)}`;
    try {
      const result = await checkout.confirm({
        returnUrl,
        redirect: "if_required",
      });

      if (result.type === "error") {
        setMessage(result.error.message || "Something went wrong. Please try again.");
        return;
      }

      router.push(`/success?session_id=${encodeURIComponent(checkout.id)}`);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form id="payment-form" onSubmit={handleSubmit} className="flex flex-col gap-6">
      <ContactDetailsElement />
      <PaymentElement
        id="payment-element"
        options={{
          layout: "tabs",
        }}
      />
      <AddressForm />
      <button
        disabled={isLoading || !checkout.canConfirm}
        id="submit"
        className="button-primary"
      >
        <span id="button-text">
          {isLoading ? "Processing…" : "Pay securely"}
        </span>
      </button>
      {message && <div className="payment-message" role="status">{message}</div>}
    </form>
  );
};

export default CheckoutForm;
