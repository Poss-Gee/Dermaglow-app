"use client";

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { useToast } from "@/hooks/use-toast";

export interface CartItem {
    id: number;
    name: string;
    price: number;
    image: string;
    quantity: number;
}

interface CartState {
    cart: CartItem[];
    addToCart: (item: CartItem) => void;
    removeFromCart: (itemId: number) => void;
    updateQuantity: (itemId: number, quantity: number) => void;
    clearCart: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      cart: [],
      addToCart: (item) => {
        const { toast } = useToast.getState();
        const existingItem = get().cart.find((cartItem) => cartItem.id === item.id);

        if (existingItem) {
          set((state) => ({
            cart: state.cart.map((cartItem) =>
              cartItem.id === item.id
                ? { ...cartItem, quantity: cartItem.quantity + 1 }
                : cartItem
            ),
          }));
          toast({ title: "Item quantity updated in cart" });
        } else {
          set((state) => ({ cart: [...state.cart, { ...item, quantity: 1 }] }));
          toast({ title: "Item added to cart" });
        }
      },
      removeFromCart: (itemId) => {
         const { toast } = useToast.getState();
         set((state) => ({
            cart: state.cart.filter((item) => item.id !== itemId),
         }));
         toast({ title: "Item removed from cart", variant: 'destructive' });
      },
      updateQuantity: (itemId, quantity) => {
        if (quantity < 1) {
            get().removeFromCart(itemId);
            return;
        }
        set((state) => ({
          cart: state.cart.map((item) =>
            item.id === itemId ? { ...item, quantity } : item
          ),
        }));
      },
      clearCart: () => {
        set({ cart: [] });
      },
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
