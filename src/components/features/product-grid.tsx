"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Heart, Search, ShoppingCart, Star } from "lucide-react";
import { useCart } from "@/hooks/use-cart";

const products = [
  {
    id: 1,
    brand: "CeraVe",
    name: "Hydrating Cleanser",
    rating: 4.8,
    reviews: 1250,
    price: 24.99,
    oldPrice: 29.99,
    image: "https://placehold.co/400x400.png",
    hint: "skincare bottle",
    isRecommended: true,
  },
  {
    id: 2,
    brand: "The Ordinary",
    name: "Vitamin C Serum",
    rating: 4.5,
    reviews: 890,
    price: 19.99,
    image: "https://placehold.co/400x400.png",
    hint: "woman smiling",
    isRecommended: false,
  },
  {
    id: 3,
    brand: "Olay",
    name: "Retinol Cream",
    rating: 4.3,
    reviews: 567,
    price: 34.99,
    image: "https://placehold.co/400x400.png",
    hint: "skincare products",
    isRecommended: false,
  },
  {
    id: 4,
    brand: "Neutrogena",
    name: "Sunscreen SPF 50",
    rating: 4.7,
    reviews: 2100,
    price: 16.99,
    image: "https://placehold.co/400x400.png",
    hint: "skincare model",
    isRecommended: true,
  },
];


export function ProductGrid() {
  const [searchTerm, setSearchTerm] = useState("");
  const { addToCart } = useCart();

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full">
        <div className="bg-gradient-to-b from-purple-500 to-purple-800 p-4 rounded-b-3xl mb-8">
            <h1 className="text-3xl font-bold text-white">Products</h1>
            <p className="text-purple-200 mb-4">Recommended for you</p>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                    type="search"
                    placeholder="Search products..."
                    className="w-full pl-10 bg-white/20 text-white placeholder:text-gray-300 border-0 focus-visible:ring-white"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </div>
      
      <div className="px-4 grid grid-cols-2 gap-4">
        {filteredProducts.map((product) => (
          <div key={product.id} className="bg-card rounded-lg overflow-hidden shadow-sm">
            <div className="relative">
              <Image
                src={product.image}
                alt={product.name}
                width={200}
                height={200}
                className="w-full h-auto aspect-square object-cover"
                data-ai-hint={product.hint}
              />
              {product.isRecommended && (
                <Badge className="absolute top-2 left-2 bg-green-500 text-white border-none">Recommended</Badge>
              )}
               <Button size="icon" variant="ghost" className="absolute top-2 right-2 h-8 w-8 bg-black/20 hover:bg-black/40 rounded-full">
                <Heart className="w-4 h-4 text-white" />
              </Button>
            </div>
            <div className="p-3">
              <p className="text-xs text-muted-foreground">{product.brand}</p>
              <h3 className="font-semibold truncate">{product.name}</h3>
              <div className="flex items-center gap-1 text-sm my-1">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span>{product.rating}</span>
                <span className="text-muted-foreground">({product.reviews})</span>
              </div>
              <div className="flex items-baseline gap-2 mb-2">
                <p className="text-lg font-bold">${product.price.toFixed(2)}</p>
                {product.oldPrice && (
                  <p className="text-sm text-muted-foreground line-through">${product.oldPrice.toFixed(2)}</p>
                )}
              </div>
              <Button 
                className="w-full bg-blue-600 hover:bg-blue-700 text-white" 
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
        ))}
      </div>
    </div>
  );
}
