
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, FormProvider, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCart } from "@/hooks/use-cart";
import { useOrderHistory } from "@/hooks/use-order-history";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { CreditCard, Smartphone, Truck } from 'lucide-react';

const checkoutSchema = z.object({
  name: z.string().min(2, "Name is required"),
  address: z.string().min(5, "A valid address is required"),
  phone: z.string().min(10, "A valid phone number is required"),
  paymentMethod: z.enum(['momo', 'card', 'cod'], { required_error: "Please select a payment method" }),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, clearCart } = useCart();
  const { addOrder } = useOrderHistory();
  const { toast } = useToast();

  const methods = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: '',
      address: '',
      phone: '',
    }
  });
  const { control, handleSubmit, formState: { errors } } = methods;

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const onSubmit = (data: CheckoutFormValues) => {
    const newOrder = {
      id: `order-${new Date().getTime()}`,
      date: new Date().toISOString(),
      items: cart,
      total: subtotal,
      status: 'Processing' as const,
      shippingAddress: {
        name: data.name,
        address: data.address,
        phone: data.phone,
      },
      paymentMethod: data.paymentMethod,
      hasUpdate: false,
    };
    
    addOrder(newOrder);
    clearCart();

    toast({
        title: "Order Placed!",
        description: "Thank you for your purchase. Your order is being processed.",
    });

    router.push('/orders');
  };
  
  if (cart.length === 0) {
      router.replace('/products');
      return null;
  }

  return (
    <>
      <PageHeader title="Checkout" />
      <div className="p-4 space-y-6">
        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Shipping Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Controller name="name" control={control} render={({ field }) => <Input id="name" {...field} />} />
                  {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Controller name="address" control={control} render={({ field }) => <Input id="address" {...field} />} />
                  {errors.address && <p className="text-sm text-destructive">{errors.address.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Controller name="phone" control={control} render={({ field }) => <Input id="phone" type="tel" {...field} />} />
                  {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
                <CardDescription>Choose how you would like to pay.</CardDescription>
              </CardHeader>
              <CardContent>
                <Controller
                  name="paymentMethod"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="space-y-3">
                      <Label className="flex items-center gap-4 rounded-md border p-4 hover:bg-accent has-[:checked]:bg-primary has-[:checked]:border-primary-foreground/50 transition-colors cursor-pointer">
                        <RadioGroupItem value="momo" id="momo" />
                        <Smartphone />
                        <span>Mobile Money</span>
                      </Label>
                      <Label className="flex items-center gap-4 rounded-md border p-4 hover:bg-accent has-[:checked]:bg-primary has-[:checked]:border-primary-foreground/50 transition-colors cursor-pointer">
                        <RadioGroupItem value="card" id="card" />
                        <CreditCard />
                        <span>Credit/Debit Card</span>
                      </Label>
                      <Label className="flex items-center gap-4 rounded-md border p-4 hover:bg-accent has-[:checked]:bg-primary has-[:checked]:border-primary-foreground/50 transition-colors cursor-pointer">
                        <RadioGroupItem value="cod" id="cod" />
                        <Truck />
                        <span>Cash on Delivery</span>
                      </Label>
                    </RadioGroup>
                  )}
                />
                 {errors.paymentMethod && <p className="text-sm text-destructive mt-2">{errors.paymentMethod.message}</p>}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>GH₵{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>GH₵15.00</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>GH₵{(subtotal + 15).toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button type="submit" size="lg" className="w-full">
              Place Order
            </Button>
          </form>
        </FormProvider>
      </div>
    </>
  );
}
