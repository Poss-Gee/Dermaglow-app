import { SkinAnalyzer } from "@/components/features/skin-analyzer";
import { PageHeader } from "@/components/layout/page-header";

export default function ScanPage() {
  return (
    <>
      <PageHeader title="AI Skin Analyzer" />
      <div className="p-4">
        <SkinAnalyzer />
      </div>
    </>
  );
}
