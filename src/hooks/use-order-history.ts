
"use client";

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItem } from './use-cart';
import { sendOrderUpdateEmail } from '@/ai/flows/send-order-update-email';
import { useUserProfile } from './use-user-profile';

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
    (set, get) => ({
      orders: [],
      addOrder: (order) => {
        set((state) => ({ 
            orders: [order, ...state.orders]
        }));
      },
      updateOrderStatus: (orderId, status) => {
        const orderToUpdate = get().orders.find(o => o.id === orderId);

        if (!orderToUpdate) return;
        
        // Check if the user is a merchant before trying to send an email.
        const { isMerchantMode } = useUserProfile.getState().profile;

        if (isMerchantMode) {
            // Trigger the simulated email notification
            sendOrderUpdateEmail({
                orderId: orderToUpdate.id,
                status: status,
                // In a real app, this email would come from the order's user account
                // but for now we'll use the one in the shipping address.
                recipientEmail: 'customer@example.com' // Placeholder email
            }).catch(console.error); // Log errors but don't block the UI update
        }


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
