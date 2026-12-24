"use client";
import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useEffect, useState } from "react";
import ConfettiExplosion from "react-confetti-explosion";

const SuccessContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [confirmation, setConfirmation] = useState<{
    sessionId: string;
    message: string;
  } | null>(null);
  const message = !sessionId
    ? "We couldn’t find a payment confirmation for this visit."
    : confirmation?.sessionId === sessionId
      ? confirmation.message
      : "Confirming your payment…";

  useEffect(() => {
    if (!sessionId) return;

    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const makeRequest = async () => {
      try {
        const res = await fetch(`/api/confirm/${sessionId}`, {
          method: "PUT",
        });
        if (!res.ok) {
          throw new Error("We couldn’t confirm your payment yet.");
        }
        if (active) {
          setConfirmation({
            sessionId,
            message: "Payment confirmed. Your order is on its way to our kitchen.",
          });
          timer = setTimeout(() => router.push("/orders"), 5000);
        }
      } catch (err) {
        if (active) {
          setConfirmation({
            sessionId,
            message: err instanceof Error ? err.message : "We couldn’t confirm your payment.",
          });
        }
      }
    };

    void makeRequest();
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [sessionId, router]);

  return (
    <section className="success-card">
      <div className="success-mark" aria-hidden="true">✓</div>
      {sessionId && <ConfettiExplosion />}
      <span className="eyebrow">Thank you for choosing Massimo</span>
      <h1 className="section-heading">A lovely choice.</h1>
      <p className="section-copy" role="status">{message}</p>
      {sessionId && (
        <p className="cart-item-meta">We’ll take you to your orders in a few seconds.</p>
      )}
    </section>
  );
};

const SuccessPage = () => (
  <Suspense
    fallback={
      <section className="success-card">
        <p className="section-copy" role="status">Confirming your payment…</p>
      </section>
    }
  >
    <SuccessContent />
  </Suspense>
);

export default SuccessPage;
