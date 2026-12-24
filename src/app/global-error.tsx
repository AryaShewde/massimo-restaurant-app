"use client";

import "./globals.css";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <main className="page-shell">
          <section className="success-card" role="alert">
            <span className="eyebrow">A brief pause</span>
            <h1 className="section-heading">Something went wrong.</h1>
            <p className="section-copy">
              We couldn’t load the restaurant. Please try again.
            </p>
            <button className="button-primary" type="button" onClick={reset}>
              Try again
            </button>
          </section>
        </main>
      </body>
    </html>
  );
}
