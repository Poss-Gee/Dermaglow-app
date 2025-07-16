"use client";

import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Camera, Star } from "lucide-react";
import { useScanHistory } from "@/hooks/use-scan-history";
import { format } from "date-fns";

export function RecentScans() {
  const { scans } = useScanHistory();
  const recentScans = scans.slice(0, 3); // Show latest 3 scans

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold px-1">Track Your Progress</h2>
      <div className="space-y-3">
        {recentScans.length > 0 ? (
          recentScans.map((scan) => (
            <Card key={scan.id} className="bg-card shadow-lg">
              <CardContent className="p-3 flex items-center gap-4">
                <div className="relative aspect-square w-16 h-16 overflow-hidden rounded-md">
                  <Image
                    src={scan.imagePreview}
                    alt={scan.mainIssue}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="font-semibold">{scan.mainIssue}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(scan.date), "PPP")}
                  </p>
                  <div className="flex items-center gap-2">
                    <Progress value={scan.confidence} className="h-1.5 bg-green-800 [&>div]:bg-green-400" />
                  </div>
                  <p className="text-xs text-muted-foreground">{scan.confidence}% confidence</p>
                </div>
                <Star className="h-6 w-6 text-yellow-500/50" />
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="bg-card shadow-lg">
            <CardContent className="p-6 text-center text-muted-foreground">
                <Camera className="mx-auto h-10 w-10 mb-4" />
                <p className="font-semibold mb-2">No scans yet!</p>
                <p className="text-sm mb-4">Your recent skin analysis results will appear here.</p>
                <Button asChild>
                    <Link href="/scan">Perform Your First Scan</Link>
                </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
