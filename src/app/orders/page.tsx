
"use client";

import { useOrderHistory, updateOrderStatus, markAllOrdersAsSeen, Order } from "@/hooks/use-order-history";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Package, ShoppingBag, Truck, CheckCheck, XCircle, MoreVertical, CreditCard, Smartphone } from "lucide-react";
import Image from "next/image";
import { format } from 'date-fns';
import { Badge } from "@/components/ui/badge";
import { useUserProfile } from "@/hooks/use-user-profile";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useEffect } from "react";


const statusColors: Record<Order['status'], string> = {
  Processing: "bg-yellow-500",
  Shipped: "bg-blue-500",
  Delivered: "bg-green-500",
  Cancelled: "bg-red-500",
};

const paymentIcons: Record<NonNullable<Order['paymentMethod']>, React.ElementType> = {
    momo: Smartphone,
    card: CreditCard,
    cod: Truck
}

const paymentLabels: Record<NonNullable<Order['paymentMethod']>, string> = {
    momo: 'Mobile Money',
    card: 'Card',
    cod: 'Cash on Delivery'
}

export default function OrdersPage() {
  const { orders } = useOrderHistory();
  const { profile } = useUserProfile();
  const { isMerchantMode } = profile;

  useEffect(() => {
    // If user is viewing their orders, mark all updates as seen.
    if (!isMerchantMode) {
      markAllOrdersAsSeen();
    }
  }, [isMerchantMode]);

  return (
    <>
      <PageHeader title={isMerchantMode ? "Manage Orders" : "My Orders"} />
      <div className="p-4 space-y-6">
        {orders.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center text-muted-foreground">
              <ShoppingBag className="mx-auto h-12 w-12 mb-4" />
              <p className="font-semibold mb-2">{isMerchantMode ? "There are no customer orders yet." : "You haven't placed any orders yet."}</p>
              {!isMerchantMode && (
                  <Button asChild>
                    <Link href="/products">Start Shopping</Link>
                  </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          orders.map((order) => {
             const PaymentIcon = order.paymentMethod ? paymentIcons[order.paymentMethod] : null;
             return (
                <Card key={order.id}>
                <CardHeader>
                    <CardTitle className="flex justify-between items-center">
                    <span>Order #{order.id.slice(-6)}</span>
                    <Badge className={`text-white ${statusColors[order.status]}`}>{order.status}</Badge>
                    </CardTitle>
                    <CardDescription>
                    {format(new Date(order.date), "PPP")}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {isMerchantMode && (
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <h4 className="font-semibold mb-1">Customer Details</h4>
                                <p className="text-xs text-muted-foreground">{order.shippingAddress.name}</p>
                                <p className="text-xs text-muted-foreground">{order.shippingAddress.address}</p>
                                <p className="text-xs text-muted-foreground">{order.shippingAddress.phone}</p>
                            </div>
                            {order.paymentMethod && PaymentIcon && (
                                <div>
                                    <h4 className="font-semibold mb-1">Payment Method</h4>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <PaymentIcon className="h-4 w-4" />
                                        <span>{paymentLabels[order.paymentMethod]}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                    {order.items.map(item => (
                        <div key={item.id} className="flex items-center gap-4">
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
                <CardFooter className="flex justify-between items-center bg-muted/50 p-4">
                    {isMerchantMode ? (
                        <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm">Update Status <MoreVertical className="ml-2"/></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => updateOrderStatus(order.id, 'Processing')}>
                                <Package className="mr-2"/> Processing
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => updateOrderStatus(order.id, 'Shipped')}>
                                <Truck className="mr-2"/> Shipped
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => updateOrderStatus(order.id, 'Delivered')}>
                                <CheckCheck className="mr-2"/> Delivered
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => updateOrderStatus(order.id, 'Cancelled')} className="text-destructive">
                                <XCircle className="mr-2"/> Cancelled
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <div className="relative">
                            <Button variant="outline" size="sm" asChild>
                                <Link href={`/orders/${order.id}`}>
                                    <Package className="mr-2"/>
                                    Track Order
                                </Link>
                            </Button>
                            {order.hasUpdate && (
                                <Badge className="absolute -top-2 -right-2 bg-blue-500 text-white animate-pulse border-none">Updated</Badge>
                            )}
                        </div>
                    )}
                    <div className="text-right">
                        <p className="text-muted-foreground text-sm">Total</p>
                        <p className="font-bold text-lg">GH₵{order.total.toFixed(2)}</p>
                    </div>
                </CardFooter>
                </Card>
            )
          })
        )}
      </div>
    </>
  );
}
