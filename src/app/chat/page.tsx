import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle } from "lucide-react";

export default function ChatPage() {
  return (
    <div className="p-4">
       <Card>
        <CardHeader>
          <CardTitle>Chat with an Expert</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center text-center h-96">
            <MessageCircle className="w-16 h-16 text-muted-foreground mb-4"/>
            <h2 className="text-2xl font-bold">Chat with an Expert</h2>
            <p className="text-muted-foreground">Ask our AI assistant for skincare advice.</p>
        </CardContent>
       </Card>
    </div>
  );
}
