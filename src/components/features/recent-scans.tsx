"use client";

import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Star } from "lucide-react";

const recentScans = [
  {
    name: "Acne",
    date: "2024-01-15",
    confidence: 85,
    image: "https://placehold.co/80x80.png",
    hint: "acne skin",
  },
  {
    name: "Dry Skin",
    date: "2024-01-10",
    confidence: 92,
    image: "https://placehold.co/80x80.png",
    hint: "dry skin",
  },
];

export function RecentScans() {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold px-1">Track Your Progress</h2>
      <div className="space-y-3">
        {recentScans.map((scan, index) => (
          <Card key={index} className="bg-card shadow-lg">
            <CardContent className="p-3 flex items-center gap-4">
              <div className="relative aspect-square w-16 h-16 overflow-hidden rounded-md">
                <Image
                  src={scan.image}
                  alt={scan.name}
                  fill
                  className="object-cover"
                  data-ai-hint={scan.hint}
                />
              </div>
              <div className="flex-1 space-y-1">
                <p className="font-semibold">{scan.name}</p>
                <p className="text-xs text-muted-foreground">{scan.date}</p>
                <div className="flex items-center gap-2">
                    <Progress value={scan.confidence} className="h-1.5 bg-green-800 [&>div]:bg-green-400" />
                </div>
                 <p className="text-xs text-muted-foreground">{scan.confidence}% confidence</p>
              </div>
              <Star className="h-6 w-6 text-yellow-500/50" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}