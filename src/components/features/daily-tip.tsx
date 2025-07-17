
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb, Loader2 } from "lucide-react";
import { useUserProfile } from "@/hooks/use-user-profile";
import { getDailyTip, DailyTipOutput } from "@/ai/flows/daily-tip-flow";
import { Skeleton } from "../ui/skeleton";
import { useDailyTipStore } from "@/hooks/use-daily-tip";

const TIP_CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

export function DailyTip() {
  const { skinType: currentSkinType } = useUserProfile();
  const { cachedTip, setCachedTip } = useDailyTipStore();
  const [tip, setTip] = useState<DailyTipOutput | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTip() {
      const userSkinType = currentSkinType || 'Normal';
      
      // Check for a valid, non-expired cached tip for the current skin type
      if (cachedTip && cachedTip.skinType === userSkinType && (Date.now() - cachedTip.timestamp < TIP_CACHE_DURATION)) {
        setTip(cachedTip.tip);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const result = await getDailyTip({ skinType: userSkinType });
        setTip(result);
        setCachedTip(result, userSkinType); // Cache the new tip
      } catch (err) {
        console.error("Failed to fetch daily tip:", err);
        setError("Could not load a tip right now. Please try again later.");
        // Set a default tip on error
        setTip({
            title: "Stay Hydrated",
            tip: "Dermatologists recommend drinking at least 8 glasses of water daily for healthy, glowing skin."
        });
      } finally {
        setLoading(false);
      }
    }
    
    // Only run the effect if the user profile is loaded
    if(currentSkinType !== undefined) {
      fetchTip();
    }
  }, [currentSkinType, cachedTip, setCachedTip]);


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
