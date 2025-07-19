
"use client";

import { cn } from "@/lib/utils";
import { CheckCircle, Package, Truck, HomeIcon } from "lucide-react";
import type { Order } from "@/hooks/use-order-history";

const timelineEvents = [
  { status: 'Processing', label: 'Processing', icon: Package },
  { status: 'Shipped', label: 'Shipped', icon: Truck },
  { status: 'Delivered', label: 'Delivered', icon: HomeIcon },
] as const;

type Status = Order['status'];

const statusOrder: Record<Status, number> = {
  Processing: 0,
  Shipped: 1,
  Delivered: 2,
  Cancelled: -1, // Special case
};

interface OrderTrackingTimelineProps {
  status: Status;
}

export function OrderTrackingTimeline({ status }: OrderTrackingTimelineProps) {
  const currentStatusIndex = statusOrder[status];

  if (status === 'Cancelled') {
    return (
      <div className="text-center text-destructive p-4 border border-destructive/50 rounded-md">
        <p className="font-semibold">This order has been cancelled.</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between w-full pt-2">
      {timelineEvents.map((event, index) => {
        const isCompleted = currentStatusIndex > index;
        const isActive = currentStatusIndex === index;
        const Icon = event.icon;

        return (
          <div key={event.label} className="flex flex-col items-center flex-1 relative">
            {/* Connector Line */}
            {index > 0 && (
              <div className={cn(
                "absolute top-4 left-[-50%] w-full h-1 z-0",
                isCompleted || isActive ? "bg-primary" : "bg-muted"
              )} />
            )}
            
            <div className="relative z-10">
              <div className={cn(
                "flex items-center justify-center w-8 h-8 rounded-full border-2 transition-colors duration-300",
                isCompleted ? "bg-primary border-primary text-primary-foreground" : "bg-card border-muted",
                isActive ? "bg-primary border-primary text-primary-foreground animate-pulse" : ""
              )}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
            
            <p className={cn(
              "text-xs text-center mt-2 transition-colors duration-300",
              isCompleted || isActive ? "font-semibold text-foreground" : "text-muted-foreground"
            )}>
              {event.label}
            </p>
          </div>
        );
      })}
    </div>
  );
}
