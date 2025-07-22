
"use client";

import { useEffect, useState } from 'react';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';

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

const newBrandSchema = z.object({
    newBrandName: z.string().min(2, "Brand name must be at least 2 characters.")
});

export default function AddProductPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { profile } = useUserProfile();
  const { addProduct, getUniqueBrands, products } = useProductsStore();
  const [brands, setBrands] = useState<string[]>([]);
  const [isAddBrandOpen, setAddBrandOpen] = useState(false);
  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandError, setNewBrandError] = useState("");


  const { control, handleSubmit, setValue, watch, formState: { errors } } = useForm<ProductFormValues>({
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
    // This will run on mount and whenever the products change
    setBrands(getUniqueBrands());
  }, [products, getUniqueBrands]);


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

  const handleAddBrand = () => {
    const validation = newBrandSchema.safeParse({ newBrandName });
    if (!validation.success) {
        setNewBrandError(validation.error.errors[0].message);
        return;
    }
    
    const newBrand = validation.data.newBrandName;
    if (brands.some(b => b.toLowerCase() === newBrand.toLowerCase())) {
        setNewBrandError("This brand already exists.");
        return;
    }
    const updatedBrands = [...brands, newBrand].sort();
    setBrands(updatedBrands);
    setValue('brand', newBrand);
    setNewBrandName("");
    setNewBrandError("");
    setAddBrandOpen(false);
    toast({ title: `New brand "${newBrand}" added.`});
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
                 <div className="flex items-center gap-2">
                    <Controller
                        name="brand"
                        control={control}
                        render={({ field }) => (
                            <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger id="brand" className="flex-1">
                                    <SelectValue placeholder="Select a brand" />
                                </SelectTrigger>
                                <SelectContent>
                                    {brands.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        )}
                    />
                    <Dialog open={isAddBrandOpen} onOpenChange={setAddBrandOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline" size="icon"><PlusCircle className="h-4 w-4" /></Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Add a New Brand</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-2">
                                <Label htmlFor="new-brand">New Brand Name</Label>
                                <Input 
                                    id="new-brand" 
                                    value={newBrandName}
                                    onChange={(e) => setNewBrandName(e.target.value)}
                                />
                                {newBrandError && <p className="text-sm text-destructive">{newBrandError}</p>}
                            </div>
                            <DialogFooter>
                                <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
                                <Button onClick={handleAddBrand}>Add Brand</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                 </div>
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
