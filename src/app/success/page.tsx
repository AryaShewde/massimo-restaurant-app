"use client";
import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useEffect, useState } from "react";
import ConfettiExplosion from "react-confetti-explosion";
import Link from "next/link";

const SuccessContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [confirmation, setConfirmation] = useState<{
    sessionId: string;
    attempt: number;
    message: string;
    isError: boolean;
  } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const message = !sessionId
    ? "We couldn’t find a payment confirmation for this visit."
    : confirmation?.sessionId === sessionId && confirmation.attempt === attempt
      ? confirmation.message
      : "Confirming your payment…";
  const hasError =
    confirmation?.sessionId === sessionId &&
    confirmation.attempt === attempt &&
    confirmation.isError;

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
          let result: { message?: string } = {};
          try {
            result = await res.json();
          } catch {
            result.message = `We couldn't confirm payment (HTTP ${res.status}).`;
          }
          throw new Error(result.message || "We couldn’t confirm your payment yet.");
        }
        if (active) {
          setConfirmation({
            sessionId,
            attempt,
            message: "Payment confirmed. Your order is on its way to our kitchen.",
            isError: false,
          });
          timer = setTimeout(() => router.push("/orders"), 5000);
        }
      } catch (err) {
        if (active) {
          setConfirmation({
            sessionId,
            attempt,
            message: err instanceof Error ? err.message : "We couldn’t confirm your payment.",
            isError: true,
          });
        }
      }
    };

    void makeRequest();
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [attempt, sessionId, router]);

  return (
    <section className="success-card">
      <div className="success-mark" aria-hidden="true">✓</div>
      {sessionId && <ConfettiExplosion />}
      <span className="eyebrow">Thank you for choosing Massimo</span>
      <h1 className="section-heading">A lovely choice.</h1>
      <p className="section-copy" role="status">{message}</p>
      {sessionId && hasError ? (
        <div className="error-actions">
          <button
            type="button"
            className="button-primary"
            onClick={() => setAttempt((value) => value + 1)}
          >
            Try confirmation again
          </button>
          <Link href="/orders" className="button-secondary">
            View your orders
          </Link>
        </div>
      ) : sessionId ? (
        <p className="cart-item-meta">We’ll take you to your orders in a few seconds.</p>
      ) : (
        <Link href="/menu" className="button-primary">Back to the menu</Link>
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
