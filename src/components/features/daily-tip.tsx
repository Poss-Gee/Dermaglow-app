
"use client";

import { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb, Loader2 } from "lucide-react";
import { useUserProfile } from "@/hooks/use-user-profile";
import { Skeleton } from "../ui/skeleton";
import { useDailyTipStore } from "@/hooks/use-daily-tip";

export function DailyTip() {
  const { profile } = useUserProfile();
  const { tip, loading, error, fetchTipIfNeeded } = useDailyTipStore();

  useEffect(() => {
    if (profile.skinType) {
      fetchTipIfNeeded(profile.skinType);
    }
  }, [profile.skinType, fetchTipIfNeeded]);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold px-1">Daily Skincare Tip</h2>
      <Card className="bg-card shadow-lg">
        <CardContent className="p-4 flex items-center gap-4 min-h-[100px]">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-900/50">
            {loading ? <Loader2 className="h-6 w-6 text-blue-300 animate-spin" /> : <Lightbulb className="h-6 w-6 text-blue-300" />}
          </div>
          {loading ? (
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ) : (
            <div className="flex-1">
              <p className="font-semibold">{tip?.title}</p>
              <p className="text-sm text-muted-foreground">
                {error || tip?.tip}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
