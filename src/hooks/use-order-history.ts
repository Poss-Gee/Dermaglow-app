
"use client";

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItem } from './use-cart';
import { sendOrderUpdateEmail } from '@/ai/flows/send-order-update-email';
import { useUserProfile } from './use-user-profile';
import { toast } from './use-toast';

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
    customerEmail: string; // Added customer email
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
      updateOrderStatus: async (orderId, status) => {
        const orderToUpdate = get().orders.find(o => o.id === orderId);

        if (!orderToUpdate) return;
        
        const { isMerchantMode } = useUserProfile.getState().profile;
        let emailSent = false;
        let emailError: string | undefined;

        if (isMerchantMode) {
            // Check if customerEmail exists on the order object
            if (!orderToUpdate.customerEmail) {
                emailError = "Customer email not found for this order.";
            } else {
                try {
                    const result = await sendOrderUpdateEmail({
                        orderId: orderToUpdate.id,
                        status: status,
                        recipientEmail: orderToUpdate.customerEmail,
                        customerName: orderToUpdate.shippingAddress.name,
                    });
                    if (result.success) {
                        emailSent = true;
                    } else {
                        emailError = result.error;
                    }
                } catch (err) {
                    console.error("Caught error sending email:", err);
                    emailError = err instanceof Error ? err.message : "An unexpected error occurred."
                }
            }
        }

        set((state) => ({
            orders: state.orders.map(o => o.id === orderId ? {...o, status, hasUpdate: true} : o)
        }));

        toast({
            title: `Order status updated to "${status}"`,
        });

        if (isMerchantMode) {
            if (emailSent) {
                toast({
                    title: "Email Notification Sent",
                    description: `An update email was sent to ${orderToUpdate.customerEmail}.`,
                });
            } else {
                toast({
                    variant: "destructive",
                    title: "Email Notification Failed",
                    description: emailError || "Could not send email. Check server configuration.",
                });
            }
        }
      },
      markOrderAsSeen: (orderId: string) => {
         if (get().orders.find(o => o.id === orderId)?.hasUpdate) {
            set((state) => ({
                orders: state.orders.map(o => o.id === orderId ? {...o, hasUpdate: false } : o)
            }))
        }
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
