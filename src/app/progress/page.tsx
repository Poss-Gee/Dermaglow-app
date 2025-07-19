
"use client";

import { PageHeader } from "@/components/layout/page-header";
import { ProgressChart } from "@/components/features/progress-chart";
import { useScanHistory } from "@/hooks/use-scan-history";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { LineChart, BarChart } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { format } from "date-fns";
import { Progress } from "@/components/ui/progress";

export default function ProgressPage() {
  const { scans } = useScanHistory();

  return (
    <>
      <PageHeader title="Your Progress" />
      <div className="p-4 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <LineChart />
                Skin Health Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            {scans.length >= 2 ? (
              <ProgressChart data={scans} />
            ) : (
              <Alert>
                <BarChart className="h-4 w-4" />
                <AlertTitle>Not Enough Data</AlertTitle>
                <AlertDescription>
                  You need at least two scans to see a progress chart. Keep scanning to track your journey!
                   <Button asChild className="mt-4 w-full">
                        <Link href="/scan">Perform a Scan</Link>
                    </Button>
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Scan History</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                {scans.length > 0 ? (
                    scans.map((scan) => (
                        <div key={scan.id} className="flex items-center gap-4 p-2 rounded-lg border">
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
                                    {format(new Date(scan.date), "PPP, p")}
                                </p>
                                <Progress value={scan.confidence} className="h-2" />
                                <p className="text-xs text-muted-foreground">{scan.confidence}% confidence</p>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-muted-foreground text-center">No scan history found.</p>
                )}
                </div>
            </CardContent>
        </Card>
      </div>
    </>
  );
}
