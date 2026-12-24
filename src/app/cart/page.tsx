"use client";
import { useCartStore } from "@/utils/store";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

const CartPage = () => {
  const { products, totalItems, totalPrice, removeFromCart } = useCartStore();
  const { data: session, status } = useSession();
  const router = useRouter();
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  useEffect(() => {
    useCartStore.persist.rehydrate();
  }, []);

  const handleCheckout = async () => {
    setCheckoutError(null);
    if (!session) {
      router.push("/login");
      return;
    }

    setIsCheckingOut(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          price: totalPrice,
          products,
          status: "Not Paid!",
          userEmail: session.user.email,
        }),
      });
      const responseText = await res.text();
      let data: { message?: string; id?: string } = {};
      try {
        data = JSON.parse(responseText) as typeof data;
      } catch {
        if (res.ok) {
          throw new Error("The checkout service returned an invalid response.");
        }
      }
      if (!res.ok) {
        throw new Error(
          data.message || `We couldn't start checkout (HTTP ${res.status}).`
        );
      }
      if (!data.id) {
        throw new Error("The order service did not return an order ID.");
      }
      router.push(`/pay/${data.id}`);
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : "We couldn't start checkout."
      );
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="page-shell">
      <header className="page-header">
        <span className="eyebrow">Saved for your table</span>
        <h1 className="section-heading">Your cart</h1>
      </header>
      {products.length ? (
        <div className="cart-layout">
          <div className="cart-items">
            {products.map((item) => (
              <article
                className="cart-item"
                key={`${item.id}:${item.optionTitle ?? ""}`}
              >
                {item.img && (
                  <div className="cart-item-image">
                    <Image
                      src={item.img}
                      alt={item.title}
                      fill
                      unoptimized
                      sizes="90px"
                    />
                  </div>
                )}
                <div>
                  <h2 className="cart-item-title">{item.title}</h2>
                  <p className="cart-item-meta">
                    {item.optionTitle ? `${item.optionTitle} · ` : ""}
                    Quantity {item.quantity}
                  </p>
                </div>
                <span className="product-price">${item.price.toFixed(2)}</span>
                <button
                  type="button"
                  className="remove-item"
                  aria-label={`Remove ${item.title} from cart`}
                  onClick={() => removeFromCart(item)}
                >
                  Remove
                </button>
              </article>
            ))}
          </div>
          <aside className="order-summary">
            <h2>Order summary</h2>
            <div className="summary-row">
              <span>Subtotal ({totalItems} items)</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Delivery</span>
              <span>Complimentary</span>
            </div>
            <div className="summary-row summary-total">
              <span>Total</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
            {checkoutError && <p className="form-error" role="alert">{checkoutError}</p>}
            <button
              className="button-primary"
              onClick={handleCheckout}
              disabled={isCheckingOut || status === "loading"}
            >
              {isCheckingOut ? "Preparing checkout…" : "Continue to checkout"}
            </button>
          </aside>
        </div>
      ) : (
        <div className="empty-state">
          <p>Your cart is waiting for something delicious.</p>
          <Link href="/menu" className="button-primary">Browse the menu</Link>
        </div>
      )}
      </div>
  );
};

export default CartPage;
