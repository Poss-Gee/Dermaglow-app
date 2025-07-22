"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Heart, Search, ShoppingCart, Star, Loader2 } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { cn } from "@/lib/utils";
import Image from "next/image";

const allProducts = [
  {
    id: 1,
    brand: "CeraVe",
    name: "Hydrating Cleanser",
    rating: 4.8,
    reviews: 1250,
    price: 150.00,
    oldPrice: 180.00,
    image: "https://images.unsplash.com/photo-1620916566398-39f168a27e20?q=80&w=400&h=400&fit=crop",
    hint: "cleanser bottle",
    isRecommended: true,
  },
  {
    id: 2,
    brand: "The Ordinary",
    name: "Niacinamide 10% + Zinc 1%",
    rating: 4.6,
    reviews: 3450,
    price: 75.00,
    image: "https://images.unsplash.com/photo-1609170831688-9d8a5733226a?q=80&w=400&h=400&fit=crop",
    hint: "serum bottle",
    isRecommended: true,
  },
  {
    id: 3,
    brand: "La Roche-Posay",
    name: "Anthelios Sunscreen",
    rating: 4.9,
    reviews: 2800,
    price: 220.00,
    image: "https://images.unsplash.com/photo-1621645263721-3b3aa73123b3?q=80&w=400&h=400&fit=crop",
    hint: "sunscreen tube",
    isRecommended: false,
  },
  {
    id: 4,
    brand: "Kiehl's",
    name: "Ultra Facial Cream",
    rating: 4.7,
    reviews: 1900,
    price: 300.00,
    oldPrice: 350.00,
    image: "https://images.unsplash.com/photo-1620916723233-1f1a4e510931?q=80&w=400&h=400&fit=crop",
    hint: "cream jar",
    isRecommended: false,
  },
  {
    id: 5,
    brand: "Drunk Elephant",
    name: "T.L.C. Sukari Babyfacial",
    rating: 4.5,
    reviews: 1100,
    price: 480.00,
    image: "https://images.unsplash.com/photo-1615396593922-44d48a3136a2?q=80&w=400&h=400&fit=crop",
    hint: "facial mask",
    isRecommended: true,
  },
  {
    id: 6,
    brand: "Glow Recipe",
    name: "Watermelon Glow Toner",
    rating: 4.6,
    reviews: 2200,
    price: 200.00,
    image: "https://images.unsplash.com/photo-1600853322361-59b40f47d934?q=80&w=400&h=400&fit=crop",
    hint: "toner bottle",
    isRecommended: false,
  },
  {
    id: 7,
    brand: "Sunday Riley",
    name: "Good Genes Lactic Acid",
    rating: 4.8,
    reviews: 1500,
    price: 500.00,
    image: "https://images.unsplash.com/photo-1612817288484-6f916006741a?q=80&w=400&h=400&fit=crop",
    hint: "luxury serum",
    isRecommended: true,
  },
  {
    id: 8,
    brand: "Supergoop!",
    name: "Unseen Sunscreen SPF 40",
    rating: 4.9,
    reviews: 4100,
    price: 250.00,
    image: "https://images.unsplash.com/photo-1599843689437-01049c3e986a?q=80&w=400&h=400&fit=crop",
    hint: "clear sunscreen",
    isRecommended: false,
  },
  {
    id: 9,
    brand: "Fenty Skin",
    name: "Fat Water Toner Serum",
    rating: 4.4,
    reviews: 1800,
    price: 180.00,
    image: "https://images.unsplash.com/photo-1619451426448-5227181f034e?q=80&w=400&h=400&fit=crop",
    hint: "skincare set",
    isRecommended: false,
  },
  {
    id: 10,
    brand: "Tatcha",
    name: "The Water Cream",
    rating: 4.7,
    reviews: 2500,
    price: 450.00,
    image: "https://images.unsplash.com/photo-1622415694233-1463a5168a35?q=80&w=400&h=400&fit=crop",
    hint: "luxury cream",
    isRecommended: true,
  },
  {
    id: 11,
    brand: "Youth to the People",
    name: "Superfood Cleanser",
    rating: 4.6,
    reviews: 1950,
    price: 220.00,
    image: "https://images.unsplash.com/photo-1556228723-8c7a72c118a1?q=80&w=400&h=400&fit=crop",
    hint: "green cleanser",
    isRecommended: false,
  },
  {
    id: 12,
    brand: "Biossance",
    name: "Squalane + Vitamin C Rose Oil",
    rating: 4.8,
    reviews: 1300,
    price: 430.00,
    image: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?q=80&w=400&h=400&fit=crop",
    hint: "face oil",
    isRecommended: true,
  },
  {
    id: 13,
    brand: "Paula's Choice",
    name: "2% BHA Liquid Exfoliant",
    rating: 4.7,
    reviews: 3200,
    price: 190.00,
    image: "https://images.unsplash.com/photo-1611754021949-3351984c192d?q=80&w=400&h=400&fit=crop",
    hint: "exfoliant liquid",
    isRecommended: true,
  },
  {
    id: 14,
    brand: "Fresh",
    name: "Soy Face Cleanser",
    rating: 4.5,
    reviews: 1600,
    price: 230.00,
    image: "https://images.unsplash.com/photo-1580854409395-86a0b1275255?q=80&w=400&h=400&fit=crop",
    hint: "gentle cleanser",
    isRecommended: false,
  },
  {
    id: 15,
    brand: "Shiseido",
    name: "Ultimune Concentrate",
    rating: 4.6,
    reviews: 980,
    price: 600.00,
    oldPrice: 650.00,
    image: "https://images.unsplash.com/photo-1588675646184-f5b0b0b0b2de?q=80&w=400&h=400&fit=crop",
    hint: "red serum",
    isRecommended: false,
  },
  {
    id: 16,
    brand: "Clinique",
    name: "Moisture Surge Hydrator",
    rating: 4.7,
    reviews: 2900,
    price: 250.00,
    image: "https://images.unsplash.com/photo-1595434199623-619f2431f9b7?q=80&w=400&h=400&fit=crop",
    hint: "pink gel cream",
    isRecommended: true,
  },
  {
    id: 17,
    brand: "Innisfree",
    name: "Pore Clearing Clay Mask",
    rating: 4.5,
    reviews: 1850,
    price: 90.00,
    image: "https://images.unsplash.com/photo-1585856417531-c42175783d8a?q=80&w=400&h=400&fit=crop",
    hint: "clay mask",
    isRecommended: false,
  },
  {
    id: 18,
    brand: "Laneige",
    name: "Lip Sleeping Mask",
    rating: 4.8,
    reviews: 5500,
    price: 130.00,
    image: "https://images.unsplash.com/photo-1588820986504-f584e0371a5f?q=80&w=400&h=400&fit=crop",
    hint: "lip mask",
    isRecommended: false,
  },
  {
    id: 19,
    brand: "First Aid Beauty",
    name: "Ultra Repair Cream",
    rating: 4.7,
    reviews: 1750,
    price: 210.00,
    image: "https://images.unsplash.com/photo-1616394584738-656712179679?q=80&w=400&h=400&fit=crop",
    hint: "repair cream",
    isRecommended: true,
  },
  {
    id: 20,
    brand: "SK-II",
    name: "Facial Treatment Essence",
    rating: 4.6,
    reviews: 850,
    price: 1100.00,
    image: "https://images.unsplash.com/photo-1512496015851-a90138baac3a?q=80&w=400&h=400&fit=crop",
    hint: "essence bottle",
    isRecommended: false,
  },
  // --- Start of duplicated products for infinite scroll ---
  {
    id: 21,
    brand: "CeraVe",
    name: "Foaming Facial Cleanser",
    rating: 4.7,
    reviews: 1500,
    price: 140.00,
    image: "https://images.unsplash.com/photo-1608524467364-96429f5f1bf8?q=80&w=400&h=400&fit=crop",
    hint: "foaming cleanser",
    isRecommended: false,
  },
  {
    id: 22,
    brand: "The Ordinary",
    name: "Hyaluronic Acid 2% + B5",
    rating: 4.7,
    reviews: 4200,
    price: 85.00,
    image: "https://images.unsplash.com/photo-1631739111494-81c9c7482d6b?q=80&w=400&h=400&fit=crop",
    hint: "clear serum",
    isRecommended: true,
  },
  {
    id: 23,
    brand: "La Roche-Posay",
    name: "Toleriane Purifying Cleanser",
    rating: 4.8,
    reviews: 2100,
    price: 160.00,
    oldPrice: 190.00,
    image: "https://images.unsplash.com/photo-1610476485523-2769225a4da3?q=80&w=400&h=400&fit=crop",
    hint: "purifying cleanser",
    isRecommended: false,
  },
   {
    id: 24,
    brand: "Glow Recipe",
    name: "Avocado Melt Retinol Eye Cream",
    rating: 4.5,
    reviews: 1500,
    price: 250.00,
    image: "https://images.unsplash.com/photo-1620917609756-324b277a834d?q=80&w=400&h=400&fit=crop",
    hint: "eye cream",
    isRecommended: true,
  },
  {
    id: 25,
    brand: "Supergoop!",
    name: "Glowscreen SPF 40",
    rating: 4.7,
    reviews: 3200,
    price: 260.00,
    image: "https://images.unsplash.com/photo-1621392672083-059942735234?q=80&w=400&h=400&fit=crop",
    hint: "glowy sunscreen",
    isRecommended: true,
  },
];

const PRODUCTS_PER_PAGE = 8;


export function ProductGrid() {
  const [searchTerm, setSearchTerm] = useState("");
  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useWishlist();

  const [displayedProducts, setDisplayedProducts] = useState(allProducts.slice(0, PRODUCTS_PER_PAGE));
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const filteredProducts = displayedProducts.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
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
  }, [page, loading, hasMore, searchTerm]);

  useEffect(() => {
    const handleScroll = () => {
      // Load more when user is 200px from the bottom
      if (window.innerHeight + document.documentElement.scrollTop < document.documentElement.offsetHeight - 200) return;
      loadMoreProducts();
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loadMoreProducts]);


  return (
    <div className="w-full">
        <div className="p-4 space-y-4">
            <p className="text-muted-foreground">Recommended for you</p>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                    type="search"
                    placeholder="Search products..."
                    className="w-full pl-10 bg-card focus-visible:ring-primary"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </div>
      
      <div className="px-4 grid grid-cols-2 gap-4 pb-4">
        {filteredProducts.map((product) => {
          const isInWishlist = wishlist.some((item) => item.id === product.id);
          return (
            <div key={product.id} className="bg-card rounded-lg overflow-hidden shadow-lg border border-border">
              <div className="relative">
                <Image
                  src={product.image}
                  alt={product.name}
                  width={400}
                  height={400}
                  className="w-full h-auto aspect-square object-cover"
                  data-ai-hint={product.hint}
                  loading="lazy"
                />
                {product.isRecommended && (
                  <Badge className="absolute top-2 left-2 bg-green-500 text-white border-none">Recommended</Badge>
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
              <div className="p-3">
                <p className="text-xs text-muted-foreground">{product.brand}</p>
                <h3 className="font-semibold truncate">{product.name}</h3>
                <div className="flex items-center gap-1 text-sm my-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span>{product.rating}</span>
                  <span className="text-muted-foreground">({product.reviews})</span>
                </div>
                <div className="flex items-baseline gap-2 mb-2">
                  <p className="text-lg font-bold text-primary">GH₵{product.price.toFixed(2)}</p>
                  {product.oldPrice && (
                    <p className="text-sm text-muted-foreground line-through">GH₵{product.oldPrice.toFixed(2)}</p>
                  )}
                </div>
                <Button 
                  className="w-full" 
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
