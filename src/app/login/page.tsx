"use client";
import { signIn, useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import React from "react";

const LoginPage = () => {
  const { status } = useSession();

  if (status === "loading") {
    return <div className="page-shell"><p className="empty-state">Preparing your account…</p></div>;
  }

  return (
    <div className="page-shell">
      <div className="auth-layout">
        <div className="auth-image">
          <Image
            src="/loginBg.png"
            alt="A warm restaurant dining room"
            fill
            priority
            sizes="(max-width: 600px) 100vw, 55vw"
            className="object-cover"
          />
          <p className="auth-image-caption">Come as you are. There&apos;s always room at the table.</p>
        </div>
        <div className="auth-copy">
          <span className="eyebrow">Your Massimo account</span>
          <h1 className="section-heading">
            {status === "authenticated" ? "You’re already at the table." : "Welcome back."}
          </h1>
          <p className="section-copy">
            {status === "authenticated"
              ? "Your account is ready. Head to your orders or browse tonight’s menu."
              : "Sign in to keep track of your orders and make your next meal even easier."}
          </p>
          {status === "authenticated" ? (
            <Link href="/orders" className="button-primary">View your orders</Link>
          ) : (
            <>
              <button
                className="button-secondary login-provider"
                type="button"
                onClick={() => signIn("google")}
              >
                <Image src="/google.png" alt="" width={20} height={20} />
                <span>Continue with Google</span>
              </button>
              <p className="section-copy">
                New to Massimo? Sign in with Google and your account will be created automatically.
              </p>
            </>
          )}
          <Link className="category-card-cta" href="/menu">Take a look at the menu →</Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
