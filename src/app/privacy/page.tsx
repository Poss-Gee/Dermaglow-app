import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Privacy Policy" />
      <div className="p-4 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Our Commitment to Your Privacy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              This is a placeholder for the Privacy Policy. In a real application, this page would detail how user data is collected, used, and protected.
            </p>
            <p>
              We would explain data handling for features like skin analysis, order history, and personal profiles, ensuring transparency and compliance with regulations like GDPR or CCPA.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}