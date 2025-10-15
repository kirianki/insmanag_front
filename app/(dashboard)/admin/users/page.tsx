'use client';

import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { getUsers, getBranches, getRoles, createUser, updateUser, deleteUser } from '@/services/accountsService';
import { User, AgencyBranch } from '@/types/api';
import { PageHeader } from '@/components/shared/PageHeader';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { UserForm, UserFormData } from './components/UserForm';
import { useToast } from '@/lib/hooks';
import { BranchUsersCard } from './components/BranchUsersCard';
import { Skeleton } from '@/components/ui/skeleton';

export default function StaffManagementPage() {
    const { user } = useAuth();
    const agencyId = user?.agency_detail.id;
    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const queryClient = useQueryClient();
    const { toast } = useToast();

    const { data: usersData, isLoading: isLoadingUsers } = useQuery({
        queryKey: ['users', agencyId],
        queryFn: () => getUsers({ agency: agencyId }).then(res => res.data),
        enabled: !!agencyId
    });
    
    const { data: branchesData, isLoading: isLoadingBranches } = useQuery({
        queryKey: ['branches', agencyId],
        queryFn: () => getBranches(agencyId!).then(res => res.data),
        enabled: !!agencyId
    });

    const { data: rolesData, isLoading: isLoadingRoles } = useQuery({
        queryKey: ['roles'],
        queryFn: () => getRoles().then(res => res.data),
    });

    const usersByBranch = useMemo(() => {
        if (!usersData?.results || !branchesData?.results) return {};
        const grouped: Record<string, User[]> = {};
        for (const branch of branchesData.results) {
            grouped[branch.id] = [];
        }
        for (const user of usersData.results) {
            if (user.branch_detail?.id && grouped[user.branch_detail.id]) {
                grouped[user.branch_detail.id].push(user);
            }
        }
        return grouped;
    }, [usersData, branchesData]);

    const mutation = useMutation({
        mutationFn: (userData: UserFormData) => {
            const payload = { ...userData, agency: agencyId };
            if (selectedUser?.id) return updateUser(selectedUser.id, payload);
            return createUser(payload);
        },
        onSuccess: () => {
            toast.success(selectedUser ? "User updated" : "User created");
            queryClient.invalidateQueries({ queryKey: ['users', agencyId] });
            setDialogOpen(false);
        },
        onError: (err: any) => toast.error("Failed", { description: err.message }),
    });

    const handleDelete = (userToDelete: User) => {
        if(confirm(`Are you sure you want to delete user ${userToDelete.first_name}?`)) {
            deleteUser(userToDelete.id).then(() => {
                toast.success("User deleted");
                queryClient.invalidateQueries({ queryKey: ['users', agencyId] });
            }).catch(err => toast.error("Delete failed", { description: err.message }));
        }
    };

    const isLoading = isLoadingUsers || isLoadingBranches || isLoadingRoles;

    return (
        <div className="space-y-6">
            <PageHeader title="Staff Management" actionButtonText="Add User" onActionButtonClick={() => { setSelectedUser(null); setDialogOpen(true); }}/>

            {isLoading ? (
                <div className="space-y-4"><Skeleton className="h-48 w-full" /><Skeleton className="h-48 w-full" /></div>
            ) : (
                branchesData?.results.map(branch => (
                    <BranchUsersCard 
                        key={branch.id} 
                        branch={branch}
                        users={usersByBranch[branch.id] || []}
                        onEdit={(userToEdit) => { setSelectedUser(userToEdit); setDialogOpen(true); }}
                        onDelete={handleDelete}
                    />
                ))
            )}
            
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>{selectedUser ? "Edit User" : "Create New User"}</DialogTitle></DialogHeader>
                    {!isLoadingBranches && !isLoadingRoles && (
                        <UserForm 
                            initialData={selectedUser} 
                            branches={branchesData?.results || []}
                            roles={rolesData?.results || []}
                            onSubmit={(data) => mutation.mutate(data)} 
                            isPending={mutation.isPending}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}