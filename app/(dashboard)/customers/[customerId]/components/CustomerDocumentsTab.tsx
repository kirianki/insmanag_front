'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getCustomerDocuments, uploadCustomerDocument } from '@/services/customerService';
import { CustomerDocument } from '@/types/api';
import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/shared/DataTable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, Upload, Download } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/lib/hooks';

const documentColumns: ColumnDef<CustomerDocument>[] = [
  { accessorKey: "document_type", header: "Document Type" },
  { 
    accessorKey: "verification_status", 
    header: "Status",
    cell: ({ row }) => <Badge>{row.original.verification_status.label}</Badge>
  },
  { accessorKey: "created_at", header: "Uploaded On", cell: ({ row }) => new Date(row.original.created_at).toLocaleDateString() },
  {
    id: "actions",
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => window.open(row.original.file, '_blank')}>
            <Download className="mr-2 h-4 w-4" /> Download
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];


export function CustomerDocumentsTab({ customerId }: { customerId: string }) {
  const [isUploadOpen, setUploadOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['customerDocuments', customerId],
    queryFn: () => getCustomerDocuments(customerId).then(res => res.data),
  });

  const uploadMutation = useMutation({
    mutationFn: (formData: FormData) => uploadCustomerDocument(customerId, formData),
    onSuccess: () => {
        toast.success("Document uploaded successfully!");
        queryClient.invalidateQueries({ queryKey: ['customerDocuments', customerId] });
        setUploadOpen(false);
    },
    onError: (error: any) => toast.error("Upload failed", { description: error.message })
  });
  
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    const docType = (document.getElementById('document_type') as HTMLInputElement).value;
    if (file && docType) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('document_type', docType);
        uploadMutation.mutate(formData);
    } else {
        toast.error("Missing file or document type.");
    }
  };

  return (
    <div>
        <div className="flex justify-end mb-4">
            <Button onClick={() => setUploadOpen(true)}><Upload className="mr-2 h-4 w-4" /> Upload Document</Button>
        </div>
        <DataTable
            columns={documentColumns}
            data={data?.results || []}
            isLoading={isLoading}
        />
        <Dialog open={isUploadOpen} onOpenChange={setUploadOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Upload New Document</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="document_type">Document Type</Label>
                        <Input id="document_type" placeholder="e.g., National ID, Passport" />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="file">File</Label>
                        <Input id="file" type="file" onChange={handleFileUpload} disabled={uploadMutation.isPending} />
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    </div>
  );
}