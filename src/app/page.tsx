
"use client";

import { PageHeader } from "@/components/layout/page-header";
import { RecentScans } from "@/components/features/recent-scans";
import { DailyTip } from "@/components/features/daily-tip";
import { Button } from "@/components/ui/button";
import { Camera, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useUserProfile } from "@/hooks/use-user-profile";

export default function Home() {
  const { profile } = useUserProfile();

  return (
    <>
      <PageHeader title={`Welcome, ${profile.name}`} subtitle="Your personal skincare assistant" showCart />
      <div className="p-4 space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <Button asChild variant="default" className="h-32 w-full flex-col gap-2 text-lg bg-gradient-to-br from-purple-400 to-purple-600 !text-white shadow-lg">
            <Link href="/scan">
              <Camera size={32} />
              <span>Scan Skin</span>
            </Link>
          </Button>
           <Button asChild variant="secondary" className="h-32 w-full flex-col gap-2 text-lg bg-gradient-to-br from-pink-400 to-pink-600 !text-white shadow-lg">
            <Link href="/chat">
              <MessageCircle size={32} />
              <span>AI Expert</span>
            </Link>
          </Button>
        </div>
        
        <RecentScans />
        
        <DailyTip />

      </div>
    </>
  );
}
