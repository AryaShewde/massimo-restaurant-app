"use client";

import Link from "next/link";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="success-card" role="alert">
      <span className="eyebrow">A brief pause</span>
      <h1 className="section-heading">Something went wrong.</h1>
      <p className="section-copy">
        We couldn’t complete that request. Please try again, or return to the menu.
      </p>
      <div className="error-actions">
        <button className="button-primary" type="button" onClick={reset}>
          Try again
        </button>
        <Link href="/menu" className="button-secondary">
          Back to the menu
        </Link>
      </div>
    </section>
  );
}
