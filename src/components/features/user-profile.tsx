"use client";

import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Camera, ChevronRight, Cog, Bell, Globe, Moon, Shield } from 'lucide-react';

export function UserProfile() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="relative w-full h-56 bg-gradient-to-b from-purple-500 to-purple-800 rounded-b-3xl">
        <div className="absolute -bottom-16 w-full px-8">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar className="w-24 h-24 border-4 border-background">
                <AvatarImage src="https://placehold.co/100x100.png" alt="User" data-ai-hint="woman smiling" />
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
              <Button size="icon" className="absolute bottom-0 right-0 rounded-full w-8 h-8 bg-primary/80 border-2 border-background">
                <Camera className="w-4 h-4" />
              </Button>
            </div>
            <div>
              <h1 className="text-2xl font-bold">User</h1>
              <p className="text-sm text-muted-foreground">possigee86@gmail.com</p>
              <p className="text-sm text-muted-foreground">Skin Type: Combination</p>
            </div>
             <Button variant="ghost" size="icon" className="ml-auto">
                <Shield size={24}/>
            </Button>
          </div>
          <Card className="mt-6">
              <CardContent className="p-4 flex justify-around text-center">
                  <div>
                      <p className="text-2xl font-bold">127</p>
                      <p className="text-sm text-muted-foreground">Scans</p>
                  </div>
                  <div>
                      <p className="text-2xl font-bold">23</p>
                      <p className="text-sm text-muted-foreground">Products</p>
                  </div>
                  <div>
                      <p className="text-2xl font-bold">4.8</p>
                      <p className="text-sm text-muted-foreground">Rating</p>
                  </div>
              </CardContent>
          </Card>
        </div>
      </header>

      <main className="flex-1 mt-24 px-4 space-y-8">
        <div>
          <h2 className="px-4 mb-2 text-lg font-semibold">Preferences</h2>
          <Card>
            <CardContent className="p-0">
               <SettingItem icon={Globe} text="Language" value="English" />
               <SettingItem icon={Moon} text="Dark Mode" isSwitch={true} />
               <SettingItem icon={Bell} text="Notifications" isSwitch={true} isLast={true} />
            </CardContent>
          </Card>
        </div>
        <div>
           <h2 className="px-4 mb-2 text-lg font-semibold">Support</h2>
            <Card>
                <CardContent className="p-0">
                    <SettingItem icon={Shield} text="Privacy" />
                    <SettingItem icon={Cog} text="Help" isLast={true}/>
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}

interface SettingItemProps {
    icon: React.ElementType;
    text: string;
    value?: string;
    isSwitch?: boolean;
    isLast?: boolean;
}

function SettingItem({ icon: Icon, text, value, isSwitch, isLast }: SettingItemProps) {
    return (
         <div className={`flex items-center p-4 ${!isLast ? 'border-b border-border' : ''}`}>
            <Icon className="w-6 h-6 text-muted-foreground mr-4" />
            <span className="flex-1">{text}</span>
            {value && <span className="text-muted-foreground mr-2">{value}</span>}
            {isSwitch ? <Switch defaultChecked/> : <ChevronRight className="w-6 h-6 text-muted-foreground" />}
        </div>
    )
}
