"use client";

import { useAuth } from "@/hooks/use-auth";
import { UserProfile } from "@/components/features/user-profile";
import { SkinTypeQuiz } from "@/components/features/skin-type-quiz";
import { PageHeader } from "@/components/layout/page-header";

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <>
      <PageHeader title="My Profile" />
      <div className="p-4 space-y-8">
        {user ? <UserProfile /> : <p>Loading...</p>}
        <SkinTypeQuiz />
      </div>
    </>
  );
}
