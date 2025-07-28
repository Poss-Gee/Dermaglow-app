
"use client";

import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { ChevronRight, Cog, Bell, Moon, Shield, Package, Edit, LineChart, Briefcase, Heart, LogOut, LogIn } from 'lucide-react';
import { useUserProfile } from '@/hooks/use-user-profile';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useScanHistory } from '@/hooks/use-scan-history';
import { useOrderHistory } from '@/hooks/use-order-history';
import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '../providers/auth-provider';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export function UserProfile() {
  const router = useRouter();
  const { toast } = useToast();
  const { profile, toggleMerchantMode, setProfile } = useUserProfile();
  const { name, skinType, profileImage, isMerchantMode } = profile;
  const { scans } = useScanHistory();
  const { orders } = useOrderHistory();
  const { theme, setTheme } = useTheme();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [merchantModeTaps, setMerchantModeTaps] = useState(0);

  const { user } = useAuth();

  useEffect(() => {
    setMounted(true);
    // Sync firebase auth profile with zustand profile
    if (user) {
        setProfile({ name: user.displayName || 'Demo User', email: user.email || 'demo@example.com' });
    }
  }, [user, setProfile]);

  const handleLogout = async () => {
    await signOut(auth);
    toast({ title: 'Logged out successfully.' });
    router.push('/login');
  };

  const handleMerchantModeToggle = () => {
    const newTaps = merchantModeTaps + 1;
    setMerchantModeTaps(newTaps);
    
    if (newTaps >= 7) {
      toggleMerchantMode();
      toast({
        title: `Merchant Mode ${!isMerchantMode ? 'Enabled' : 'Disabled'}`,
        description: !isMerchantMode ? 'Order management is now available.' : 'You are now in standard user mode.',
      });
      setMerchantModeTaps(0); // Reset tap count
    } else if (newTaps > 3) {
      // Give a hint after a few taps
      toast({
        description: `${7 - newTaps} more taps to toggle merchant mode.`,
      });
    }
  };
  
  if (!user) {
    return (
        <div className="p-4 flex flex-col items-center justify-center h-[calc(100vh-10rem)] text-center">
            <p className="mb-4 text-muted-foreground">Log in to view your profile and track your progress.</p>
            <Button asChild>
                <Link href="/login">
                    <LogIn className="mr-2" />
                    Log In / Sign Up
                </Link>
            </Button>
        </div>
    )
  }

  return (
    <div className="flex flex-col text-foreground">
        <div className="flex items-center gap-4 mb-6">
            <div className="relative">
              <Avatar className="w-24 h-24 border-4 border-background shadow-md">
                <AvatarImage src={user.photoURL || profileImage || `https://placehold.co/100x100.png`} alt="User" data-ai-hint="woman smiling" />
                <AvatarFallback>{user.displayName?.charAt(0) || 'U'}</AvatarFallback>
              </Avatar>
            </div>
            <div className="flex-1 cursor-pointer" onClick={handleMerchantModeToggle} title="Tap 7 times to toggle merchant mode">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold">{user.displayName || 'User'}</h1>
                 <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-muted-foreground"
                    onClick={(e) => { e.stopPropagation(); router.push('/profile/edit'); }}
                  >
                    <Edit className="h-4 w-4" />
                    <span className="sr-only">Edit Profile</span>
                 </Button>
              </div>
              <p className="text-sm text-muted-foreground">{user.email}</p>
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
                  <SettingItem icon={Package} text={isMerchantMode ? "Manage Orders" : "My Orders"} />
               </Link>
                <Link href="/wishlist" passHref>
                  <SettingItem icon={Heart} text="My Wishlist" />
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
                    {isMerchantMode && (
                        <SettingItem
                            icon={Briefcase}
                            text="Merchant Mode Active"
                            isSwitch={false}
                        />
                    )}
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
        <div className="pt-4 flex flex-col gap-2">
            <Button asChild>
                <Link href="/profile/quiz" className="w-full">Take Skin Type Quiz</Link>
            </Button>
            <Button onClick={handleLogout} variant="destructive" className="w-full">
                <LogOut className="mr-2"/>
                Logout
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
