
"use client";

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItem } from './use-cart';

export interface Order {
    id: string;
    date: string;
    items: CartItem[];
    total: number;
    status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
    shippingAddress: {
        name: string;
        address: string;
        phone: string;
    };
}

interface OrderHistoryState {
    orders: Order[];
    addOrder: (order: Order) => void;
}

export const useOrderHistory = create<OrderHistoryState>()(
  persist(
    (set) => ({
      orders: [],
      addOrder: (order) => {
        set((state) => ({ 
            orders: [order, ...state.orders]
        }));
      },
    }),
    {
      name: 'order-history-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
