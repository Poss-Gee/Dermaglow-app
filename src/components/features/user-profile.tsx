
"use client";

import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { ChevronRight, Cog, Bell, Moon, Shield, Package, Edit, LineChart, Briefcase } from 'lucide-react';
import { useUserProfile } from '@/hooks/use-user-profile';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useScanHistory } from '@/hooks/use-scan-history';
import { useOrderHistory } from '@/hooks/use-order-history';
import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';

export function UserProfile() {
  const router = useRouter();
  const { profile, toggleMerchantMode } = useUserProfile();
  const { name, email, skinType, profileImage, isMerchantMode } = profile;
  const { scans } = useScanHistory();
  const { orders } = useOrderHistory();
  const { theme, setTheme } = useTheme();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="flex flex-col text-foreground">
        <div className="flex items-center gap-4 mb-6">
            <div className="relative">
              <Avatar className="w-24 h-24 border-4 border-background shadow-md">
                <AvatarImage src={profileImage || `https://placehold.co/100x100.png`} alt="User" data-ai-hint="woman smiling" />
                <AvatarFallback>{name.charAt(0)}</AvatarFallback>
              </Avatar>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold">{name}</h1>
                 <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-muted-foreground"
                    onClick={() => router.push('/profile/edit')}
                  >
                    <Edit className="h-4 w-4" />
                    <span className="sr-only">Edit Profile</span>
                 </Button>
              </div>
              <p className="text-sm text-muted-foreground">{email}</p>
              <p className="text-sm text-muted-foreground">Skin Type: {skinType || 'Not set'}</p>
            </div>
        </div>
        
        <Card className="mb-6">
            <CardContent className="p-4 flex justify-around text-center">
                <div>
                    <p className="text-2xl font-bold">{scans.length}</p>
                    <p className="text-sm text-muted-foreground">Scans</p>
                </div>
                <div>
                    <p className="text-2xl font-bold">{orders.length}</p>
                    <p className="text-sm text-muted-foreground">Orders</p>
                </div>
                <div>
                    <p className="text-sm text-muted-foreground mt-1">Last scan</p>
                    <p className="font-semibold">{scans.length > 0 ? 'Today' : 'N/A'}</p>
                </div>
            </CardContent>
        </Card>


      <div className="space-y-6">
        <div>
          <h2 className="px-4 mb-2 text-lg font-semibold">Account</h2>
          <Card>
            <CardContent className="p-0 divide-y divide-border">
               <Link href="/progress" passHref>
                  <SettingItem icon={LineChart} text="View Progress" />
               </Link>
               <Link href="/orders" passHref>
                  <SettingItem icon={Package} text="My Orders" />
               </Link>
               <SettingItem 
                 icon={Bell} 
                 text="Notifications" 
                 isSwitch={true} 
                 checked={notificationsEnabled} 
                 onCheckedChange={setNotificationsEnabled} 
               />
               {mounted && (
                 <>
                    <SettingItem 
                        icon={Moon} 
                        text="Dark Mode" 
                        isSwitch={true} 
                        checked={theme === 'dark'} 
                        onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')} 
                    />
                    <SettingItem
                        icon={Briefcase}
                        text="Merchant Mode"
                        isSwitch={true}
                        checked={isMerchantMode}
                        onCheckedChange={toggleMerchantMode}
                    />
                 </>
               )}
            </CardContent>
          </Card>
        </div>
        <div>
           <h2 className="px-4 mb-2 text-lg font-semibold">Support</h2>
            <Card>
                <CardContent className="p-0 divide-y divide-border">
                    <Link href="/privacy" passHref><SettingItem icon={Shield} text="Privacy Policy" /></Link>
                    <Link href="/help" passHref><SettingItem icon={Cog} text="Help & Support"/></Link>
                </CardContent>
            </Card>
        </div>
        <div className="pt-4">
            <Button asChild>
                <Link href="/profile/quiz" className="w-full">Take Skin Type Quiz</Link>
            </Button>
        </div>
      </div>
    </div>
  );
}

interface SettingItemProps {
    icon: React.ElementType;
    text: string;
    value?: string;
    isSwitch?: boolean;
    checked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
}

function SettingItem({ icon: Icon, text, value, isSwitch, checked, onCheckedChange }: SettingItemProps) {
    const content = (
         <div className="flex items-center p-4">
            <Icon className="w-5 h-5 text-muted-foreground mr-4" />
            <span className="flex-1 font-medium">{text}</span>
            {value && <span className="text-muted-foreground mr-2">{value}</span>}
            {isSwitch ? (
              <Switch checked={checked} onCheckedChange={onCheckedChange} />
            ) : (
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            )}
        </div>
    );

    return isSwitch ? content : <div className="hover:bg-accent cursor-pointer">{content}</div>
}
