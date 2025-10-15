'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Bell, UserCircle, LogOut, Settings, User as UserIcon } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

// A helper to generate a more readable page title from the URL path
const generatePageTitle = (path: string): string => {
  if (path === '/dashboard') return 'Dashboard';

  const parts = path.split('/').filter(Boolean);
  const title = parts[parts.length - 1] || '';
  return title.charAt(0).toUpperCase() + title.slice(1).replace(/-/g, ' ');
};

export function Header() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const pageTitle = generatePageTitle(pathname);

  const userInitials = `${user?.first_name?.charAt(0) || ''}${user?.last_name?.charAt(0) || ''}`;

  return (
    <header className="h-16 flex-shrink-0 flex items-center justify-between px-4 sm:px-6 lg:px-8 bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
      <div>
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white">{pageTitle}</h1>
      </div>
      <div className="flex items-center space-x-4">
        {/* Notifications Button */}
        <Button variant="ghost" size="icon" className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
          <Bell className="h-5 w-5" />
          <span className="sr-only">Notifications</span>
        </Button>

        {/* User Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-full">
              <Avatar className="h-9 w-9">
                <AvatarImage src={user?.profile?.profile_picture} alt={`${user?.first_name} ${user?.last_name}`} />
                <AvatarFallback>{userInitials}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">
                  {user?.first_name || 'User'} {user?.last_name || ''}
                </p>
                <p className="text-xs leading-none text-muted-foreground">
                  {user?.email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            
            {/* ====================================================== */}
            {/* --- THIS IS THE CORRECTED SECTION --- */}
            {/* ====================================================== */}
            <DropdownMenuItem asChild>
              {/* This now links to the main settings page, which defaults to the profile tab */}
              <Link href="/settings">
                <UserIcon className="mr-2 h-4 w-4" />
                <span>My Profile</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              {/* This links directly to the security tab within the settings page */}
              <Link href="/settings?tab=security">
                <Settings className="mr-2 h-4 w-4" />
                <span>Change Password</span>
              </Link>
            </DropdownMenuItem>
            {/* ====================================================== */}

            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout} className="text-red-600 focus:bg-red-50 focus:text-red-600 cursor-pointer">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}