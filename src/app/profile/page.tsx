"use client";

import { UserProfile } from "@/components/features/user-profile";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";
import Link from "next/link";


export default function ProfilePage() {
  return (
    <>
      <PageHeader title="My Profile" />
       <div className="absolute top-6 right-4">
        <Button asChild variant="outline" size="sm">
            <Link href="/profile/edit">
                <Edit className="mr-2 h-4 w-4" />
                Edit Profile
            </Link>
        </Button>
      </div>
      <div className="p-4 space-y-8">
        <UserProfile />
      </div>
    </>
  );
}