"use client"
import { useCartStore } from "@/utils/store";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect } from "react";

const CartIcon = () => {
  const products = useCartStore((state) => state.products);
  const totalItems = products.reduce(
    (total, product) => total + product.quantity,
    0
  );

  useEffect(() => {
    useCartStore.persist.rehydrate();
  }, []);

  return (
    <Link href="/cart" className="cart-link" aria-label={`Cart, ${totalItems} items`}>
      <>
        <span className="cart-icon-image">
          <Image
            src="/cart.png"
            alt=""
            fill
            priority
            sizes="21px"
            className="object-contain"
          />
        </span>
        <span>Cart ({totalItems})</span>
      </>
    </Link>
  );
};

export default CartIcon;
