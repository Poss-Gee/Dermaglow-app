
"use client";

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItem } from './use-cart';
import { useEffect } from 'react';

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
    _updateOrderStatus: (orderId: string, status: Order['status']) => void;
}

const useOrderHistoryStore = create<OrderHistoryState>()(
  persist(
    (set) => ({
      orders: [],
      addOrder: (order) => {
        set((state) => ({ 
            orders: [order, ...state.orders]
        }));
      },
      _updateOrderStatus: (orderId, status) => {
        set((state) => ({
            orders: state.orders.map(o => o.id === orderId ? {...o, status} : o)
        }))
      }
    }),
    {
      name: 'order-history-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);


// Custom hook that includes the simulation logic
export const useOrderHistory = () => {
    const { orders, addOrder, _updateOrderStatus } = useOrderHistoryStore();

    useEffect(() => {
        const timers: NodeJS.Timeout[] = [];

        orders.forEach(order => {
            if (order.status === 'Processing') {
                const timer1 = setTimeout(() => {
                    _updateOrderStatus(order.id, 'Shipped');
                }, 30 * 1000); // 30 seconds to Shipped
                timers.push(timer1);
            }
            if (order.status !== 'Delivered' && order.status !== 'Cancelled') {
                 const timer2 = setTimeout(() => {
                    _updateOrderStatus(order.id, 'Delivered');
                }, 60 * 1000); // 60 seconds to Delivered
                timers.push(timer2);
            }
        });

        return () => {
            timers.forEach(clearTimeout);
        };
    }, [orders, _updateOrderStatus]);

    return { orders, addOrder };
}
