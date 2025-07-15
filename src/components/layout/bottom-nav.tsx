"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Camera, MessageCircle, ShoppingBag, User } from "lucide-react";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/scan", label: "Scan", icon: Camera },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/products", label: "Products", icon: ShoppingBag },
  { href: "/profile", label: "Profile", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-1/2 z-50 h-20 w-full max-w-md -translate-x-1/2 border-t bg-card/80 backdrop-blur-sm">
      <div className="grid h-full grid-cols-5">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 text-sm font-medium",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              <link.icon className="h-6 w-6" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
