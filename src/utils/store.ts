import { ActionTypes, CartItemType, CartType } from "@/types/types";
import { create } from "zustand";
import { persist } from "zustand/middleware";

const INITIAL_STATE = {
  products: [],
  totalItems: 0,
  totalPrice: 0,
};

const isCartItem = (value: unknown): value is CartItemType => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    typeof item.price === "number" &&
    Number.isFinite(item.price) &&
    item.price >= 0 &&
    typeof item.quantity === "number" &&
    Number.isSafeInteger(item.quantity) &&
    item.quantity > 0 &&
    (item.img === undefined || typeof item.img === "string") &&
    (item.optionTitle === undefined || typeof item.optionTitle === "string")
  );
};

const getCartTotals = (products: CartItemType[]) => ({
  totalItems: products.reduce((total, product) => total + product.quantity, 0),
  totalPrice: products.reduce((total, product) => total + product.price, 0),
});

export const useCartStore = create(
  persist<CartType & ActionTypes>(
    (set) => ({
      products: INITIAL_STATE.products,
      totalItems: INITIAL_STATE.totalItems,
      totalPrice: INITIAL_STATE.totalPrice,
      addToCart(item) {
        set((state) => {
          const productInState = state.products.find(
            (product) =>
              product.id === item.id &&
              product.optionTitle === item.optionTitle
          );
          const products = productInState
            ? state.products.map((product) =>
                product.id === productInState.id &&
                product.optionTitle === productInState.optionTitle
                  ? {
                      ...item,
                      quantity: item.quantity + product.quantity,
                      price: item.price + product.price,
                    }
                  : product
              )
            : [...state.products, item];

          return { products, ...getCartTotals(products) };
        });
      },
      removeFromCart(item) {
        set((state) => {
          const products = state.products.filter(
            (product) =>
              product.id !== item.id ||
              product.optionTitle !== item.optionTitle
          );
          return { products, ...getCartTotals(products) };
        });
      },
    }),
    {
      name: "cart",
      skipHydration: true,
      merge: (persistedState, currentState) => {
        const persistedProducts =
          typeof persistedState === "object" &&
          persistedState !== null &&
          !Array.isArray(persistedState) &&
          "products" in persistedState &&
          Array.isArray(persistedState.products)
            ? persistedState.products
            : [];
        const products = persistedProducts.filter(isCartItem);

        if (products.length !== persistedProducts.length) {
          console.error("Invalid saved cart items were discarded during hydration.");
        }

        return {
          ...currentState,
          products,
          ...getCartTotals(products),
        };
      },
    }
  )
);
