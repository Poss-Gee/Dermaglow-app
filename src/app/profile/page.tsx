import { PageHeader } from "@/components/layout/page-header";
import { SkinTypeQuiz } from "@/components/features/skin-type-quiz";


export default function ProfilePage() {
  return (
    <>
      <PageHeader title="Skin Type Quiz" />
      <div className="p-4">
        <SkinTypeQuiz />
      </div>
    </>
  );
}
