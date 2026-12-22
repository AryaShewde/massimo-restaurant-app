"use client";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import ConfettiExplosion from "react-confetti-explosion";

const SuccessPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const payment_intent = searchParams.get("payment_intent");
  const [message, setMessage] = useState("Confirming your payment…");

  useEffect(() => {
    if (!payment_intent) {
      setMessage("We couldn’t find a payment confirmation for this visit.");
      return;
    }

    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const makeRequest = async () => {
      try {
        const res = await fetch(`/api/confirm/${payment_intent}`, {
          method: "PUT",
        });
        if (!res.ok) {
          throw new Error("We couldn’t confirm your payment yet.");
        }
        if (active) {
          setMessage("Payment confirmed. Your order is on its way to our kitchen.");
          timer = setTimeout(() => router.push("/orders"), 5000);
        }
      } catch (err) {
        if (active) {
          setMessage(err instanceof Error ? err.message : "We couldn’t confirm your payment.");
        }
      }
    };

    void makeRequest();
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [payment_intent, router]);

  return (
    <section className="success-card">
      <div className="success-mark" aria-hidden="true">✓</div>
      {payment_intent && <ConfettiExplosion />}
      <span className="eyebrow">Thank you for choosing Massimo</span>
      <h1 className="section-heading">A lovely choice.</h1>
      <p className="section-copy" role="status">{message}</p>
      {payment_intent && (
        <p className="cart-item-meta">We’ll take you to your orders in a few seconds.</p>
      )}
    </section>
  );
};

export default SuccessPage;
