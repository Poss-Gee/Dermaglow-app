
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, Camera, MessageCircle, ShoppingBag, User, LogIn } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCart } from "@/hooks/use-cart";
import { Badge } from "../ui/badge";
import { useOrderHistory } from "@/hooks/use-order-history";
import { useAuth } from "../providers/auth-provider";

const navLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/scan", label: "Scan", icon: Camera, protected: true },
  { href: "/chat", label: "Chat", icon: MessageCircle, protected: true },
  { href: "/products", label: "Products", icon: ShoppingBag },
  { href: "/profile", label: "Profile", icon: User, protected: true },
];

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const { cart } = useCart();
  const { orders } = useOrderHistory();
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const hasOrderUpdate = orders.some(order => order.hasUpdate);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string, isProtected?: boolean) => {
    if (isProtected && !user) {
      e.preventDefault();
      router.push('/login');
    }
  }

  return (
    <nav className="fixed bottom-0 left-1/2 z-50 h-20 w-full max-w-md -translate-x-1/2 border-t bg-card/95 backdrop-blur-sm">
      <div className="grid h-full grid-cols-5">
        {navLinks.map((link) => {
          const isActive = pathname.startsWith(link.href) && (link.href !== '/' || pathname === '/');
          const isProtected = link.protected;

          let Icon = link.icon;
          let label = link.label;

          if (isProtected && !user && link.href === '/profile') {
              Icon = LogIn;
              label = "Login";
          }
          
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={(e) => handleNav(e, link.href, isProtected)}
              className={cn(
                "relative flex flex-col items-center justify-center gap-1 text-sm font-medium transition-colors",
                isActive ? "text-primary-foreground" : "text-muted-foreground",
                "hover:text-primary-foreground"
              )}
            >
              <div className={cn("p-2 rounded-full transition-colors", isActive && "bg-accent")}>
                <Icon className="h-6 w-6" />
              </div>
              <span className="sr-only">{label}</span>
               {link.href === "/products" && itemCount > 0 && (
                <Badge className="absolute top-1 right-3 h-5 w-5 justify-center p-0 bg-red-500 text-white border-none">{itemCount}</Badge>
              )}
              {link.href === "/profile" && user && hasOrderUpdate && (
                 <span className="absolute top-2 right-4 h-2 w-2 rounded-full bg-red-500"></span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
