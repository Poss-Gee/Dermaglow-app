"use client";

import { SkinTypeQuiz } from "@/components/features/skin-type-quiz";
import { PageHeader } from "@/components/layout/page-header";

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="Skin Type Quiz" />
      <div className="p-4 space-y-8">
        <SkinTypeQuiz />
      </div>
    </>
  );
}