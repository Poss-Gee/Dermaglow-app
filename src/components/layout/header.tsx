"use client";

import Link from "next/link";
import { Bell, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";

export function Header() {
  const { cart } = useCart();
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-50 w-full bg-gradient-to-b from-purple-900/50 to-background">
      <div className="container mx-auto flex h-28 items-start justify-between p-4">
        <div>
          <p className="text-muted-foreground">Welcome back!</p>
          <h1 className="text-3xl font-bold text-foreground">User</h1>
          <p className="text-sm text-muted-foreground">AI-Powered Skin Analysis</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Button variant="ghost" size="icon" asChild>
                <Link href="/cart">
                    <ShoppingCart className="h-6 w-6" />
                    <span className="sr-only">Cart</span>
                </Link>
            </Button>
            {itemCount > 0 &&
                <div className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                    {itemCount}
                </div>
            }
          </div>
          <div className="relative">
            <Button variant="ghost" size="icon">
              <Bell className="h-6 w-6" />
              <span className="sr-only">Notifications</span>
            </Button>
            <div className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
              3
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
