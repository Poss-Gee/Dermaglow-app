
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
    paymentMethod: 'momo' | 'card' | 'cod';
    hasUpdate?: boolean;
}

interface OrderHistoryState {
    orders: Order[];
    addOrder: (order: Order) => void;
    updateOrderStatus: (orderId: string, status: Order['status']) => void;
    markOrderAsSeen: (orderId: string) => void;
    markAllOrdersAsSeen: () => void;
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
      updateOrderStatus: (orderId, status) => {
        set((state) => ({
            orders: state.orders.map(o => o.id === orderId ? {...o, status, hasUpdate: true} : o)
        }))
      },
      markOrderAsSeen: (orderId: string) => {
        set((state) => ({
            orders: state.orders.map(o => o.id === orderId ? {...o, hasUpdate: false } : o)
        }))
      },
      markAllOrdersAsSeen: () => {
        set((state) => ({
            orders: state.orders.map(o => ({...o, hasUpdate: false}))
        }))
      }
    }),
    {
      name: 'order-history-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// Export a standalone function for updating status
export const { updateOrderStatus, markAllOrdersAsSeen, markOrderAsSeen } = useOrderHistory.getState();
