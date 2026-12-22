"use client";

import { ProductType } from "@/types/types";
import { useCartStore } from "@/utils/store";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

const Price = ({ product }: { product: ProductType }) => {
  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState(0);

  const { addToCart } = useCartStore();
  const selectedOption = product.options?.[selected];
  const total = quantity * (product.price + (selectedOption?.additionalPrice ?? 0));

  useEffect(()=>{
    useCartStore.persist.rehydrate()
  },[])

  const handleCart = ()=>{
    addToCart({
      id: product.id,
      title: product.title,
      img: product.img,
      price: total,
      ...(selectedOption && { optionTitle: selectedOption.title }),
      quantity: quantity,
    })
    toast.success("The product added to the cart!")
  }

  return (
    <div className="price-panel">
      <h2 className="product-price">${total.toFixed(2)}</h2>
      {Boolean(product.options?.length) && (
        <div className="price-options" aria-label="Choose an option">
          {product.options?.map((option, index) => (
            <button
              key={option.title}
              type="button"
              className="price-option"
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
            >
              {option.title} {option.additionalPrice > 0 && `(+$${option.additionalPrice.toFixed(2)})`}
            </button>
          ))}
        </div>
      )}
      <div className="price-controls">
        <div className="quantity-control">
          <span>Quantity</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => setQuantity((prev) => (prev > 1 ? prev - 1 : 1))}
            >
              −
            </button>
            <span>{quantity}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQuantity((prev) => (prev < 9 ? prev + 1 : 9))}
            >
              +
            </button>
          </div>
        </div>
        <button
          className="button-primary"
          type="button"
          onClick={handleCart}
        >
          Add to your cart
        </button>
      </div>
    </div>
  );
};

export default Price;
