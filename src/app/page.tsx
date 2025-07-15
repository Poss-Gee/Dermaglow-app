import Link from "next/link";
import { Header } from "@/components/layout/header";
import { RecentScans } from "@/components/features/recent-scans";
import { DailyTip } from "@/components/features/daily-tip";
import { Button } from "@/components/ui/button";
import { Camera, MessageCircle } from "lucide-react";

export default function Home() {
  return (
    <>
      <Header />
      <div className="p-4 space-y-8">
        <div className="grid grid-cols-2 gap-4">
          <Button asChild variant="default" className="h-28 w-full flex-col gap-2 text-lg bg-gradient-to-br from-red-500 to-orange-500 !text-white">
            <Link href="/scan">
              <Camera size={32} />
              <span>Scan Skin</span>
            </Link>
          </Button>
           <Button asChild variant="secondary" className="h-28 w-full flex-col gap-2 text-lg bg-gradient-to-br from-cyan-500 to-blue-500 !text-white">
            <Link href="/chat">
              <MessageCircle size={32} />
              <span>Chat Expert</span>
            </Link>
          </Button>
        </div>
        
        <RecentScans />
        
        <DailyTip />

      </div>
    </>
  );
}
