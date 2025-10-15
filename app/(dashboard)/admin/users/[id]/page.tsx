'use client';

import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getUserById } from '@/services/accountsService';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Mail, Phone, Briefcase, Building } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { CommissionRulesTab } from './components/CommissionRulesTab';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function UserDetailPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [userId, setUserId] = useState<string | null>(null);

  // Extract userId from pathname: /users/[userId]
  useEffect(() => {
    const segments = pathname.split('/').filter(Boolean);
    const id = segments[segments.length - 1];
    console.log('pathname:', pathname);
    console.log('extracted userId:', id);
    setUserId(id);
  }, [pathname]);

  const { data: user, isLoading, isError, error } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => {
      console.log('Making API request for userId:', userId);
      return getUserById(userId!).then(res => res.data);
    },
    enabled: !!userId,
  });

  // Debug: Log query state
  useEffect(() => {
    console.log('Query state:', { isLoading, isError, error, userExists: !!user });
  }, [isLoading, isError, error, user]);

  if (isError) {
      return (
          <div>
              <p>Error loading user: {error.message}</p>
          </div>
      )
  }

  if (isLoading || !user) {
      return (
          <div className="space-y-6">
              <Skeleton className="h-9 w-48" />
              <Card>
                  <CardContent className="pt-6">
                      <div className="flex items-center space-x-4">
                          <Skeleton className="h-16 w-16 rounded-full" />
                          <div className="space-y-2">
                              <Skeleton className="h-6 w-48" />
                              <Skeleton className="h-4 w-64" />
                          </div>
                      </div>
                  </CardContent>
              </Card>
              <Card>
                  <CardHeader><Skeleton className="h-6 w-32" /></CardHeader>
                  <CardContent className="grid sm:grid-cols-2 gap-4">
                      <Skeleton className="h-8 w-full" />
                      <Skeleton className="h-8 w-full" />
                  </CardContent>
              </Card>
          </div>
      );
  }

  const userInitials = `${user.first_name?.charAt(0) || ''}${user.last_name?.charAt(0) || ''}`;

  return (
    <div className="space-y-6">
      <Button variant="outline" size="sm" onClick={() => router.back()}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Staff Management
      </Button>
      
      <Card>
        <CardContent className="pt-6">
            <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16">
                    <AvatarImage src={user.profile?.profile_picture} alt={`${user.first_name} ${user.last_name}`} />
                    <AvatarFallback>{userInitials}</AvatarFallback>
                </Avatar>
                <div>
                    <h1 className="text-2xl font-bold">{user.first_name} {user.last_name}</h1>
                    <div className="flex items-center flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-muted-foreground">
                        <div className="flex items-center"><Mail className="mr-1.5 h-4 w-4" /> {user.email}</div>
                        {user.profile?.phone_number && <div className="flex items-center"><Phone className="mr-1.5 h-4 w-4" /> {user.profile.phone_number}</div>}
                    </div>
                </div>
            </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
            <div className="flex items-center">
                <Briefcase className="mr-2 h-4 w-4 text-muted-foreground" />
                <strong>Role:</strong>
                <div className="ml-2 flex gap-1">
                    {user.roles.map((r: any) => <Badge key={r.id}>{r.name}</Badge>)}
                </div>
            </div>
            <div className="flex items-center">
                <Building className="mr-2 h-4 w-4 text-muted-foreground" />
                <strong>Branch:</strong>
                <span className="ml-2">{user.branch_detail.branch_name}</span>
            </div>
        </CardContent>
      </Card>

      <CommissionRulesTab userId={userId} />
    </div>
  );
}