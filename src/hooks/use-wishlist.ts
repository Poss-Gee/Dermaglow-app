
"use client";

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { toast } from "@/hooks/use-toast";
import type { CartItem } from './use-cart';

// We can reuse the CartItem type for the wishlist for simplicity
export type WishlistItem = CartItem;

interface WishlistState {
    wishlist: WishlistItem[];
    toggleWishlist: (item: WishlistItem) => void;
}

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      wishlist: [],
      toggleWishlist: (item) => {
        const existingItem = get().wishlist.find((wishlistItem) => wishlistItem.id === item.id);

        if (existingItem) {
          // Remove from wishlist
          set((state) => ({
            wishlist: state.wishlist.filter((wishlistItem) => wishlistItem.id !== item.id),
          }));
          toast({ title: "Removed from wishlist" });
        } else {
          // Add to wishlist
          set((state) => ({ wishlist: [...state.wishlist, item] }));
          toast({ title: "Added to wishlist" });
        }
      },
    }),
    {
      name: 'wishlist-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
