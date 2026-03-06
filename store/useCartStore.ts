"use client";

// NOTE: Cart/store functionality removed for voting application.
// This file intentionally left minimal to avoid runtime errors from imports.

export const useCartStore = () => {
  // placeholder - cart functionality removed
  return {
    cart: [],
    addToCart: () => {},
    removeFromCart: () => {},
    increaseQuantity: () => {},
    decreaseQuantity: () => {},
    clearCart: () => {},
    getTotalItems: () => 0,
    getTotalPrice: () => 0,
  } as const;
};
