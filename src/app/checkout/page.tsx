
"use client";

import { useEffect } from 'react';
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
import { CreditCard, Smartphone, Truck, Info } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import { useUserProfile } from '@/hooks/use-user-profile';

const checkoutSchema = z.object({
  name: z.string().min(2, "Name is required"),
  address: z.string().min(5, "A valid address is required"),
  phone: z.string().min(10, "A valid phone number is required"),
  paymentMethod: z.enum(['momo', 'card', 'cod'], { required_error: "Please select a payment method" }),
  cardNumber: z.string().optional(),
  expiryDate: z.string().optional(),
  cvc: z.string().optional(),
}).superRefine((data, ctx) => {
    if (data.paymentMethod === 'card') {
        if (!data.cardNumber || !/^\d{16}$/.test(data.cardNumber)) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "A valid 16-digit card number is required.",
                path: ['cardNumber'],
            });
        }
        if (!data.expiryDate || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(data.expiryDate)) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Expiry date must be in MM/YY format.",
                path: ['expiryDate'],
            });
        }
        if (!data.cvc || !/^\d{3,4}$/.test(data.cvc)) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "A valid 3 or 4-digit CVC is required.",
                path: ['cvc'],
            });
        }
    }
});


type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, clearCart } = useCart();
  const { addOrder } = useOrderHistory();
  const { toast } = useToast();
  const { profile } = useUserProfile();

  const methods = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: profile.name,
      address: '',
      phone: '',
      cardNumber: '',
      expiryDate: '',
      cvc: '',
    }
  });
  const { control, handleSubmit, watch, formState: { errors } } = methods;

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const selectedPaymentMethod = watch('paymentMethod');

  useEffect(() => {
    if (cart.length === 0) {
      router.replace('/products');
    }
  }, [cart, router]);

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
      customerEmail: profile.email,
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
                      <Label className="flex items-start gap-4 rounded-md border p-4 hover:bg-accent has-[:checked]:bg-primary has-[:checked]:border-primary-foreground/50 transition-colors cursor-pointer">
                        <RadioGroupItem value="momo" id="momo" className="mt-1"/>
                        <div className="flex-1">
                            <div className="flex items-center gap-4"><Smartphone /> <span>Mobile Money</span></div>
                            <div className={cn("mt-4 transition-all duration-300 ease-in-out overflow-hidden", selectedPaymentMethod === 'momo' ? "max-h-40" : "max-h-0")}>
                                <Alert>
                                    <Info className="h-4 w-4"/>
                                    <AlertTitle>Next Steps</AlertTitle>
                                    <AlertDescription>
                                       You will receive a payment prompt on your phone after placing the order.
                                    </AlertDescription>
                                </Alert>
                            </div>
                        </div>
                      </Label>
                      <Label className="flex items-start gap-4 rounded-md border p-4 hover:bg-accent has-[:checked]:bg-primary has-[:checked]:border-primary-foreground/50 transition-colors cursor-pointer">
                        <RadioGroupItem value="card" id="card" className="mt-1"/>
                        <div className="flex-1">
                             <div className="flex items-center gap-4"><CreditCard /> <span>Credit/Debit Card</span></div>
                             <div className={cn("mt-4 space-y-4 transition-all duration-300 ease-in-out overflow-hidden", selectedPaymentMethod === 'card' ? "max-h-96" : "max-h-0")}>
                                <div className="space-y-2">
                                    <Label htmlFor="cardNumber">Card Number</Label>
                                    <Controller name="cardNumber" control={control} render={({ field }) => <Input id="cardNumber" placeholder="1234 5678 9101 1121" {...field} />} />
                                    {errors.cardNumber && <p className="text-sm text-destructive">{errors.cardNumber.message}</p>}
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="expiryDate">Expiry Date</Label>
                                        <Controller name="expiryDate" control={control} render={({ field }) => <Input id="expiryDate" placeholder="MM/YY" {...field} />} />
                                        {errors.expiryDate && <p className="text-sm text-destructive">{errors.expiryDate.message}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="cvc">CVC</Label>
                                        <Controller name="cvc" control={control} render={({ field }) => <Input id="cvc" placeholder="123" {...field} />} />
                                        {errors.cvc && <p className="text-sm text-destructive">{errors.cvc.message}</p>}
                                    </div>
                                </div>
                             </div>
                        </div>
                      </Label>
                      <Label className="flex items-start gap-4 rounded-md border p-4 hover:bg-accent has-[:checked]:bg-primary has-[:checked]:border-primary-foreground/50 transition-colors cursor-pointer">
                        <RadioGroupItem value="cod" id="cod" className="mt-1"/>
                        <div className="flex-1">
                            <div className="flex items-center gap-4"><Truck /> <span>Cash on Delivery</span></div>
                            <div className={cn("mt-4 transition-all duration-300 ease-in-out overflow-hidden", selectedPaymentMethod === 'cod' ? "max-h-40" : "max-h-0")}>
                                <Alert>
                                    <Info className="h-4 w-4"/>
                                    <AlertDescription>
                                        Please have the exact amount ready for the delivery person.
                                    </AlertDescription>
                                </Alert>
                            </div>
                        </div>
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
