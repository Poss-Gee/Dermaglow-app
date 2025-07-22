
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useUserProfile } from '@/hooks/use-user-profile';
import { useProductsStore } from '@/hooks/use-products';
import { Checkbox } from '@/components/ui/checkbox';

const productSchema = z.object({
  name: z.string().min(3, "Product name must be at least 3 characters."),
  brand: z.string().min(2, "Brand name is required."),
  price: z.coerce.number().min(0, "Price cannot be negative."),
  oldPrice: z.coerce.number().optional(),
  image: z.string().url("Please enter a valid image URL."),
  hint: z.string().optional(),
  isRecommended: z.boolean().default(false),
});

type ProductFormValues = z.infer<typeof productSchema>;

export default function AddProductPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { profile } = useUserProfile();
  const { addProduct } = useProductsStore();

  const { control, handleSubmit, formState: { errors } } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      brand: "",
      price: 0,
      oldPrice: undefined,
      image: "",
      hint: "",
      isRecommended: false,
    },
  });

  useEffect(() => {
    // Redirect if not in merchant mode
    if (!profile.isMerchantMode) {
      router.replace('/products');
    }
  }, [profile.isMerchantMode, router]);

  const onSubmit = (data: ProductFormValues) => {
    const newProduct = {
      id: new Date().getTime(), // Simple unique ID
      ...data,
      rating: 0, // Default values for new products
      reviews: 0,
    };
    addProduct(newProduct);
    toast({
      title: "Product Added!",
      description: `${data.name} has been added to the store.`,
    });
    router.push('/products');
  };

  if (!profile.isMerchantMode) {
    // Render nothing while redirecting
    return null;
  }

  return (
    <>
      <PageHeader title="Add New Product" showBackButton backHref="/products" />
      <div className="p-4">
        <Card>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Product Details</CardTitle>
              <CardDescription>Enter the information for the new product.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name</Label>
                <Controller name="name" control={control} render={({ field }) => <Input id="name" {...field} />} />
                {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="brand">Brand</Label>
                <Controller name="brand" control={control} render={({ field }) => <Input id="brand" {...field} />} />
                {errors.brand && <p className="text-sm text-destructive">{errors.brand.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Price (GH₵)</Label>
                  <Controller name="price" control={control} render={({ field }) => <Input id="price" type="number" step="0.01" {...field} />} />
                  {errors.price && <p className="text-sm text-destructive">{errors.price.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="oldPrice">Old Price (GH₵, Optional)</Label>
                  <Controller name="oldPrice" control={control} render={({ field }) => <Input id="oldPrice" type="number" step="0.01" {...field} />} />
                  {errors.oldPrice && <p className="text-sm text-destructive">{errors.oldPrice.message}</p>}
                </div>
              </div>
               <div className="space-y-2">
                <Label htmlFor="image">Image URL</Label>
                <Controller name="image" control={control} render={({ field }) => <Input id="image" placeholder="https://images.unsplash.com/..." {...field} />} />
                {errors.image && <p className="text-sm text-destructive">{errors.image.message}</p>}
              </div>
               <div className="space-y-2">
                <Label htmlFor="hint">Image AI Hint</Label>
                <Controller name="hint" control={control} render={({ field }) => <Input id="hint" placeholder="e.g. 'serum bottle'" {...field} />} />
                {errors.hint && <p className="text-sm text-destructive">{errors.hint.message}</p>}
              </div>
              <div className="flex items-center space-x-2">
                 <Controller
                    name="isRecommended"
                    control={control}
                    render={({ field }) => (
                      <Checkbox
                        id="isRecommended"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                <Label htmlFor="isRecommended" className="cursor-pointer">Mark as Recommended</Label>
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit">Add Product</Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </>
  );
}
