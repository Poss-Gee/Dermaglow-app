"use client";

import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";

const recommendedProducts = [
  {
    name: "Gentle Hydrating Cleanser",
    description: "A mild, non-irritating formula that soothes and cleanses.",
    price: "$24.99",
    image: "https://placehold.co/400x400.png",
    hint: "skincare bottle",
  },
  {
    name: "Vitamin C Brightening Serum",
    description: "Reduces dark spots and boosts skin radiance.",
    price: "$45.00",
    image: "https://placehold.co/400x400.png",
    hint: "serum product",
  },
  {
    name: "Daily Defense Sunscreen SPF 50",
    description: "Broad-spectrum protection without the white cast.",
    price: "$32.50",
    image: "https://placehold.co/400x400.png",
    hint: "sunscreen tube",
  },
  {
    name: "Retinol Night Repair Cream",
    description: "Improves skin texture and reduces fine lines.",
    price: "$55.00",
    image: "https://placehold.co/400x400.png",
    hint: "cream jar",
  },
  {
    name: "Calming Clay Mask",
    description: "Purifies pores and reduces excess oil for a clear complexion.",
    price: "$28.00",
    image: "https://placehold.co/400x400.png",
    hint: "face mask",
  },
  {
    name: "Peptide Firming Eye Cream",
    description: "Reduces puffiness and dark circles for a refreshed look.",
    price: "$42.00",
    image: "https://placehold.co/400x400.png",
    hint: "eye cream",
  },
];

export function ProductRecommendations() {
  return (
    <div className="w-full">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">Curated For You</h2>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          Top-rated products to help you achieve your skincare goals.
        </p>
      </div>
      <Carousel
        opts={{
          align: "start",
          loop: true,
        }}
        className="w-full"
      >
        <CarouselContent>
          {recommendedProducts.map((product, index) => (
            <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
              <div className="p-1">
                <Card className="h-full flex flex-col">
                  <CardHeader className="p-0">
                    <div className="relative aspect-square w-full overflow-hidden rounded-t-lg">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-cover"
                        data-ai-hint={product.hint}
                      />
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col p-6">
                    <CardTitle className="text-xl font-semibold mb-2">{product.name}</CardTitle>
                    <CardDescription className="flex-1 mb-4">{product.description}</CardDescription>
                    <div className="flex justify-between items-center">
                      <p className="text-2xl font-bold text-foreground">{product.price}</p>
                      <Button>
                        <ShoppingCart className="mr-2 h-4 w-4" />
                        Add to Cart
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="hidden sm:flex" />
        <CarouselNext className="hidden sm:flex" />
      </Carousel>
    </div>
  );
}
