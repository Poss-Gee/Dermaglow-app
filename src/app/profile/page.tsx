import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User } from "lucide-react";

export default function ProfilePage() {
  return (
    <div className="p-4">
       <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center text-center h-96">
            <User className="w-16 h-16 text-muted-foreground mb-4"/>
            <h2 className="text-2xl font-bold">Coming Soon</h2>
            <p className="text-muted-foreground">Your profile page is under construction.</p>
        </CardContent>
       </Card>
    </div>
  );
}
