"use client";

import { OrderType } from "@/types/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";
import { toast } from "react-toastify";

const OrdersPage = () => {
  const { data: session, status } = useSession();

  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [router, status]);

  const { isLoading, isFetching, error, data, refetch } = useQuery({
    queryKey: ["orders"],
    enabled: status === "authenticated",
    queryFn: async () => {
      const res = await fetch("/api/orders");
      let result: { message?: string } | OrderType[];
      try {
        result = await res.json();
      } catch {
        throw new Error(
          res.ok
            ? "The order service returned an invalid response."
            : `We couldn't load your orders (HTTP ${res.status}).`
        );
      }
      if (!res.ok) {
        throw new Error(
          !Array.isArray(result) && result.message
            ? result.message
            : "We couldn't load your orders."
        );
      }
      if (!Array.isArray(result)) {
        throw new Error("The order service returned an invalid response.");
      }
      return result;
    },
  });

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => {
      return fetch(`/api/orders/${id}`, {
        method:"PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(status),
      }).then(async (res) => {
        const responseText = await res.text();
        let result: { message?: string } = {};
        try {
          result = JSON.parse(responseText) as typeof result;
        } catch {
          if (res.ok) {
            throw new Error("The order service returned an invalid response.");
          }
        }
        if (!res.ok) {
          throw new Error(
            result.message || `We couldn't update this order (HTTP ${res.status}).`
          );
        }
      });
    },
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order status updated.");
    },
    onError(error: unknown) {
      toast.error(error instanceof Error ? error.message : "Order update failed.");
    },
  });

  const handleUpdate = (e: React.FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault();
    const form = e.currentTarget;
    const input = form.elements.namedItem("status");
    if (input instanceof HTMLInputElement && input.value.trim()) {
      mutation.mutate({ id, status: input.value.trim() });
    }
  };

  if (isLoading || status === "loading") {
    return <div className="page-shell"><p className="empty-state">Loading your orders…</p></div>;
  }
  if (status === "unauthenticated") {
    return <div className="page-shell"><p className="empty-state">Sign in to view your orders.</p></div>;
  }

  return (
    <div className="page-shell">
      <header className="page-header">
        <span className="eyebrow">From our kitchen to your table</span>
        <h1 className="section-heading">Your orders</h1>
      </header>
      {error ? (
        <div role="alert">
          <p className="form-error">
            {error instanceof Error ? error.message : "We couldn't load your orders."}
          </p>
          <button
            type="button"
            className="button-secondary"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            {isFetching ? "Loading…" : "Try again"}
          </button>
        </div>
      ) : data?.length ? (
        <div className="order-list">
          {data.map((item) => (
            <article className="order-card" key={item.id}>
              <div className="order-card-top">
                <span className="order-card-id" title={item.id}>Order {item.id}</span>
                <span className="order-status">{item.status}</span>
              </div>
              <div className="order-card-bottom">
                <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                <span>{item.products.map((product) => product.title).join(", ")}</span>
                <strong className="product-price">${Number(item.price).toFixed(2)}</strong>
                {session?.user.isAdmin && (
                  <form
                    className="order-update-form"
                    onSubmit={(e) => handleUpdate(e, item.id)}
                  >
                    <input
                      className="form-control"
                      name="status"
                      aria-label={`Update status for order ${item.id}`}
                      defaultValue={item.status}
                    />
                    <button className="button-secondary" disabled={mutation.isPending}>
                      {mutation.isPending ? "Updating…" : "Update"}
                    </button>
                  </form>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-state">No orders just yet. Your next favourite is on the menu.</p>
      )}
    </div>
  );
};

export default OrdersPage;
