import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function HelpPage() {
  return (
    <>
      <PageHeader title="Help & Support" />
      <div className="p-4 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
            <CardDescription>
              Find answers to common questions below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger>How does the AI Skin Analyzer work?</AccordionTrigger>
                <AccordionContent>
                  The AI Skin Analyzer uses a machine learning model to identify potential skin concerns from your photo. For best results, use a clear, well-lit photo without makeup.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger>Is the AI diagnosis accurate?</AccordionTrigger>
                <AccordionContent>
                  The AI provides a suggestion and is not a substitute for professional medical advice. Always consult a certified dermatologist for any serious skin concerns.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3">
                <AccordionTrigger>How do I track my order?</AccordionTrigger>
                <AccordionContent>
                  You can track your order status from the "My Orders" section on your profile page. Click on any order to see its detailed tracking information.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </>
  );
}