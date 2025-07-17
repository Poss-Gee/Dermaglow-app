"use client";

import { UserProfile } from "@/components/features/user-profile";
import { PageHeader } from "@/components/layout/page-header";

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="My Profile" />
      <div className="p-4 space-y-8">
        <UserProfile />
      </div>
    </>
  );
}
