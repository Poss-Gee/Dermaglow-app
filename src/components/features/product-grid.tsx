
"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Heart, Search, ShoppingCart, Star, Loader2, Trash2 } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { cn } from "@/lib/utils";
import { useProductsStore, Product } from "@/hooks/use-products";
import { useUserProfile } from "@/hooks/use-user-profile";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

const PRODUCTS_PER_PAGE = 8;

export function ProductGrid() {
  const [searchTerm, setSearchTerm] = useState("");
  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useWishlist();
  const { products: allProducts, deleteProduct } = useProductsStore();
  const { profile } = useUserProfile();

  const [displayedProducts, setDisplayedProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  // Memoize filtered products
  const filteredProducts = displayedProducts.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const loadInitialProducts = useCallback(() => {
    setLoading(true);
    const initial = allProducts.slice(0, PRODUCTS_PER_PAGE);
    setDisplayedProducts(initial);
    setPage(1);
    setHasMore(allProducts.length > PRODUCTS_PER_PAGE);
    setLoading(false);
  }, [allProducts]);

  useEffect(() => {
    loadInitialProducts();
  }, [allProducts, loadInitialProducts]);

  const loadMoreProducts = useCallback(() => {
    if (loading || !hasMore || searchTerm) return;

    setLoading(true);
    setTimeout(() => {
      const nextPage = page + 1;
      const newProducts = allProducts.slice(0, nextPage * PRODUCTS_PER_PAGE);

      setDisplayedProducts(newProducts);
      setPage(nextPage);
      if (newProducts.length >= allProducts.length) {
        setHasMore(false);
      }
      setLoading(false);
    }, 500); // Simulate network delay
  }, [page, loading, hasMore, searchTerm, allProducts]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.innerHeight + document.documentElement.scrollTop < document.documentElement.offsetHeight - 200 || loading) return;
      loadMoreProducts();
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loadMoreProducts, loading]);


  return (
    <div className="w-full">
        <div className="p-4 space-y-4">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                    type="search"
                    placeholder="Search products or brands..."
                    className="w-full pl-10 bg-card focus-visible:ring-primary"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </div>

      <div className="px-4 grid grid-cols-2 gap-4 pb-4">
        {filteredProducts.map((product) => {
          const isInWishlist = wishlist.some((item) => item.id === product.id);
          const discountPercentage = product.oldPrice && product.price < product.oldPrice 
            ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
            : 0;

          return (
            <div key={product.id} className="bg-card rounded-lg overflow-hidden shadow-lg border border-border flex flex-col group relative">
              <div className="relative aspect-square w-full">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 50vw, 33vw"
                  className="object-cover"
                  data-ai-hint={product.hint}
                  loading="lazy"
                />
                {profile.isMerchantMode && (
                   <AlertDialog>
                      <AlertDialogTrigger asChild>
                         <Button variant="destructive" size="icon" className="absolute top-2 left-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 className="h-4 w-4" />
                         </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                          <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the product "{product.name}".
                              </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => deleteProduct(product.id)}>Delete</AlertDialogAction>
                          </AlertDialogFooter>
                      </AlertDialogContent>
                   </AlertDialog>
                )}
                {discountPercentage > 0 && (
                  <Badge className="absolute top-2 left-2 bg-red-500 text-white border-none">
                    -{discountPercentage}%
                  </Badge>
                )}
                 <Button
                    size="icon"
                    variant="ghost"
                    className="absolute top-2 right-2 h-8 w-8 bg-black/20 hover:bg-black/40 rounded-full"
                    onClick={() => toggleWishlist({
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      image: product.image,
                      quantity: 1, // Wishlist doesn't need quantity, but matches CartItem
                    })}
                  >
                  <Heart className={cn("w-4 h-4 text-white", isInWishlist && "fill-red-500 text-red-500")} />
                </Button>
              </div>
              <div className="p-3 flex flex-col flex-grow">
                <p className="text-xs text-muted-foreground">{product.brand}</p>
                <h3 className="font-semibold truncate flex-grow">{product.name}</h3>
                <div className="flex items-center gap-1 text-sm my-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span>{product.rating.toFixed(1)}</span>
                  <span className="text-muted-foreground text-xs">({product.reviews})</span>
                </div>
                <div className="flex items-baseline gap-2 mb-2">
                  <p className="text-lg font-bold text-primary">GH₵{product.price.toFixed(2)}</p>
                  {product.oldPrice && (
                    <p className="text-sm text-muted-foreground line-through">GH₵{product.oldPrice.toFixed(2)}</p>
                  )}
                </div>
                <Button
                  className="w-full mt-auto"
                  onClick={() => addToCart({
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      image: product.image,
                      quantity: 1,
                  })}
                >
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Add to Cart
                </Button>
              </div>
            </div>
          )
        })}
      </div>
       {loading && (
        <div className="flex justify-center items-center p-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
      {!hasMore && !searchTerm && (
        <div className="text-center text-muted-foreground p-4">
            <p>You've reached the end of the list!</p>
        </div>
      )}
    </div>
  );
}
