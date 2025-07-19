
"use client";

import { useParams, useRouter } from 'next/navigation';
import { useOrderHistory, markOrderAsSeen } from '@/hooks/use-order-history';
import { PageHeader } from '@/components/layout/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { OrderTrackingTimeline } from '@/components/features/order-tracking-timeline';
import { AlertTriangle, ArrowLeft, Home, Package2 } from 'lucide-react';
import { format } from 'date-fns';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect } from 'react';

export default function OrderDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const { orders } = useOrderHistory();
  const orderId = params.id as string;

  const order = orders.find(o => o.id === orderId);
  
  useEffect(() => {
    // Only mark as seen if the order exists and has a pending update.
    // This prevents an infinite re-render loop.
    if(order?.hasUpdate) {
        markOrderAsSeen(order.id);
    }
  }, [order, orderId])

  if (!order) {
    return (
      <div className="p-4">
        <PageHeader title="Order Not Found" showBackButton backHref="/orders" />
        <Alert variant="destructive" className="mt-4">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Order Not Found</AlertTitle>
          <AlertDescription>
            The order you are looking for does not exist or could not be found.
          </AlertDescription>
        </Alert>
        <Button onClick={() => router.push('/orders')} className="mt-4 w-full">
            <ArrowLeft className="mr-2" />
            Back to All Orders
        </Button>
      </div>
    );
  }

  return (
    <>
      <PageHeader title={`Order #${order.id.slice(-6)}`} showBackButton backHref="/orders" />
      <div className="p-4 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Order Tracking</CardTitle>
            <CardDescription>
              Placed on {format(new Date(order.date), "PPP")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <OrderTrackingTimeline status={order.status} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Items Ordered</CardTitle>
          </CardHeader>
          <CardContent className="divide-y">
            {order.items.map(item => (
              <div key={item.id} className="flex items-center gap-4 py-4">
                <div className="relative h-16 w-16 rounded-md overflow-hidden">
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                </div>
                <p className="font-semibold">GH₵{(item.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Shipping & Payment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold">Shipping Address</h4>
              <p className="text-muted-foreground">{order.shippingAddress.name}</p>
              <p className="text-muted-foreground">{order.shippingAddress.address}</p>
              <p className="text-muted-foreground">{order.shippingAddress.phone}</p>
            </div>
            <div>
              <h4 className="font-semibold">Total Amount</h4>
              <p className="font-bold text-lg">GH₵{order.total.toFixed(2)}</p>
            </div>
          </CardContent>
        </Card>
        
        <div className="flex gap-2">
            <Button variant="outline" className="w-full" asChild>
                <Link href="/products">
                    <Home className="mr-2" />
                    Continue Shopping
                </Link>
            </Button>
            <Button variant="secondary" className="w-full" asChild>
                <Link href="/orders">
                    <Package2 className="mr-2"/>
                    All Orders
                </Link>
            </Button>
        </div>
      </div>
    </>
  );
}
