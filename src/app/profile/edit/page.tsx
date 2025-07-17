
"use client";

import { PageHeader } from "@/components/layout/page-header";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUserProfile } from "@/hooks/use-user-profile";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Camera } from "lucide-react";
import React, { useEffect } from "react";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email address."),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function EditProfilePage() {
  const { toast } = useToast();
  const router = useRouter();
  const { profile, setProfileImage, setProfile } = useUserProfile();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const { control, handleSubmit, reset, formState: { errors } } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profile.name,
      email: profile.email,
    },
  });

  useEffect(() => {
    reset(profile);
  }, [profile, reset]);


  const onSubmit = (data: ProfileFormValues) => {
    setProfile(data);
    toast({
      title: "Profile Updated",
      description: "Your profile information has been successfully saved.",
    });
    router.push('/profile');
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
        toast({ title: "Profile picture updated!" });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <>
      <PageHeader title="Edit Profile" />
      <div className="p-4">
        <Card>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your personal details here.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="flex items-center gap-4">
                    <div className="relative">
                        <Avatar className="w-24 h-24">
                            <AvatarImage src={profile.profileImage || `https://placehold.co/100x100.png`} alt="User" data-ai-hint="woman smiling"/>
                            <AvatarFallback>{profile.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <Button 
                            type="button"
                            size="icon" 
                            className="absolute bottom-0 right-0 rounded-full w-8 h-8"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <Camera className="w-4 h-4" />
                        </Button>
                        <Input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="image/*"
                            onChange={handleImageChange}
                        />
                    </div>
                    <div className="flex-1">
                        <p className="font-semibold text-lg">{profile.name}</p>
                        <p className="text-muted-foreground">{profile.email}</p>
                    </div>
                </div>

              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Controller name="name" control={control} render={({ field }) => <Input id="name" {...field} />} />
                {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Controller name="email" control={control} render={({ field }) => <Input id="email" type="email" {...field} />} />
                {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
              </div>
               <div className="space-y-2 pt-4">
                    <Label>Skin Type</Label>
                    <Card className="bg-muted">
                        <CardContent className="p-4">
                           <p className="text-sm text-muted-foreground mb-2">Your current skin type is set. You can update it by retaking the quiz.</p>
                           <Button asChild variant="secondary" type="button">
                               <Link href="/profile/quiz">Retake Skin Type Quiz</Link>
                           </Button>
                        </CardContent>
                    </Card>
                </div>
            </CardContent>
            <CardFooter>
              <Button type="submit">Save Changes</Button>
            </CardFooter>
          </form>
        </card>
      </div>
    </>
  );
}
