
"use client";

import { useWishlist } from "@/hooks/use-wishlist";
import { useCart } from "@/hooks/use-cart";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";

export default function WishlistPage() {
  const { wishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = (item: (typeof wishlist)[0]) => {
    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      quantity: 1,
    });
    // We can keep it in the wishlist or remove it.
    // For now, let's remove it for a cleaner experience.
    toggleWishlist(item);
  };

  return (
    <>
      <PageHeader title="My Wishlist" showBackButton backHref="/profile"/>
      <div className="p-4">
        <Card className="shadow-lg">
          <CardContent className="p-4">
            {wishlist.length === 0 ? (
              <div className="text-center py-12">
                <Heart className="mx-auto h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground my-4">Your wishlist is empty.</p>
                <Button asChild>
                  <Link href="/products">Find products you'll love</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {wishlist.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 p-2 rounded-lg border">
                    <div className="relative h-20 w-20 overflow-hidden rounded-md">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-lg font-bold text-primary">GH₵{item.price.toFixed(2)}</p>
                    </div>
                    <div className="flex flex-col gap-2">
                       <Button size="icon" onClick={() => handleMoveToCart(item)}>
                            <ShoppingCart className="h-4 w-4" />
                       </Button>
                       <Button variant="outline" size="icon" onClick={() => toggleWishlist(item)}>
                            <Trash2 className="h-4 w-4" />
                       </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
