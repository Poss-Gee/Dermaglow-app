"use client";

import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Camera, ChevronRight, Cog, Bell, Globe, Moon, Shield, LogOut } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';

export function UserProfile() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  if (!user) {
    return null; // Or a loading spinner
  }

  return (
    <div className="flex flex-col text-foreground">
        <div className="flex items-center gap-4 mb-6">
            <div className="relative">
              <Avatar className="w-24 h-24 border-4 border-background shadow-md">
                <AvatarImage src={user.photoURL || `https://placehold.co/100x100.png`} alt={user.displayName || 'User'} data-ai-hint="woman smiling" />
                <AvatarFallback>{user.email?.[0].toUpperCase()}</AvatarFallback>
              </Avatar>
              <Button size="icon" className="absolute bottom-0 right-0 rounded-full w-8 h-8 bg-primary/80 border-2 border-background">
                <Camera className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{user.displayName || "User"}</h1>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              <p className="text-sm text-muted-foreground">Skin Type: Combination</p>
            </div>
        </div>
        
        <Card className="mb-6">
            <CardContent className="p-4 flex justify-around text-center">
                <div>
                    <p className="text-2xl font-bold">12</p>
                    <p className="text-sm text-muted-foreground">Scans</p>
                </div>
                <div>
                    <p className="text-2xl font-bold">5</p>
                    <p className="text-sm text-muted-foreground">Products</p>
                </div>
                <div>
                    <p className="text-sm text-muted-foreground mt-1">Last scan</p>
                    <p className="font-semibold">3 days ago</p>
                </div>
            </CardContent>
        </Card>


      <div className="space-y-6">
        <div>
          <h2 className="px-4 mb-2 text-lg font-semibold">Preferences</h2>
          <Card>
            <CardContent className="p-0 divide-y divide-border">
               <SettingItem icon={Bell} text="Notifications" isSwitch={true} />
               <SettingItem icon={Moon} text="Dark Mode" isSwitch={true} />
               <SettingItem icon={Globe} text="Language" value="English" />
            </CardContent>
          </Card>
        </div>
        <div>
           <h2 className="px-4 mb-2 text-lg font-semibold">Support</h2>
            <Card>
                <CardContent className="p-0 divide-y divide-border">
                    <SettingItem icon={Shield} text="Privacy Policy" />
                    <SettingItem icon={Cog} text="Help & Support"/>
                </CardContent>
            </Card>
        </div>
        <Button onClick={handleSignOut} variant="outline" className="w-full">
            <LogOut className="mr-2"/>
            Sign Out
        </Button>
      </div>
    </div>
  );
}

interface SettingItemProps {
    icon: React.ElementType;
    text: string;
    value?: string;
    isSwitch?: boolean;
}

function SettingItem({ icon: Icon, text, value, isSwitch }: SettingItemProps) {
    return (
         <div className="flex items-center p-4">
            <Icon className="w-5 h-5 text-muted-foreground mr-4" />
            <span className="flex-1 font-medium">{text}</span>
            {value && <span className="text-muted-foreground mr-2">{value}</span>}
            {isSwitch ? <Switch defaultChecked/> : <ChevronRight className="w-5 h-5 text-muted-foreground" />}
        </div>
    )
}
