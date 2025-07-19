
"use client";

import Link from "next/link";
import { Bell, ShoppingCart, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { usePathname, useRouter } from "next/navigation";
import { useOrderHistory } from "@/hooks/use-order-history";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  showCart?: boolean;
  showBackButton?: boolean;
  backHref?: string;
}

export function PageHeader({ title, subtitle, showCart = false, showBackButton = false, backHref }: PageHeaderProps) {
  const { cart } = useCart();
  const { orders } = useOrderHistory();
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const router = useRouter();

  const hasOrderUpdate = orders.some(order => order.hasUpdate);

  const handleBack = () => {
    if (backHref) {
      router.push(backHref);
    } else {
      router.back();
    }
  };


  return (
    <header className="sticky top-0 z-40 w-full bg-background/80 pb-4 pt-6 backdrop-blur-sm">
      <div className="container mx-auto flex max-w-md items-center justify-between px-4">
        <div className="flex items-center gap-3">
            {showBackButton && (
              <Button variant="ghost" size="icon" onClick={handleBack}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
            )}
            <div>
                <h1 className="text-2xl font-bold text-foreground">{title}</h1>
                {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
            </div>
        </div>
        <div className="flex items-center gap-1">
          {showCart && (
            <div className="relative">
              <Button variant="ghost" size="icon" asChild>
                <Link href="/cart">
                  <ShoppingCart className="h-5 w-5" />
                  <span className="sr-only">Cart</span>
                </Link>
              </Button>
              {itemCount > 0 && (
                <div className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                  {itemCount}
                </div>
              )}
            </div>
          )}
          <div className="relative">
            <Button variant="ghost" size="icon" asChild>
                <Link href="/orders">
                    <Bell className="h-5 w-5" />
                    <span className="sr-only">Notifications</span>
                </Link>
            </Button>
            {hasOrderUpdate && (
                <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500"></span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
