import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb } from "lucide-react";

export function DailyTip() {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold px-1">Daily Skincare Tip</h2>
      <Card className="bg-card shadow-lg">
        <CardContent className="p-4 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-900/50">
            <Lightbulb className="h-6 w-6 text-blue-300" />
          </div>
          <div className="flex-1">
            <p className="font-semibold">Stay Hydrated</p>
            <p className="text-sm text-muted-foreground">
              Dermatologists recommend drinking at least 8 glasses of water daily for healthy, glowing skin.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}