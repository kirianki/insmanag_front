// app/(dashboard)/claims/components/columns.tsx

"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Claim, ClaimStatus } from "@/types/api"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Button } from "@/components/ui/button"

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

const getStatusBadgeVariant = (status?: ClaimStatus): BadgeVariant => {
  if (!status) return 'outline';
  if (['APPROVED', 'SETTLED'].includes(status)) return 'default';
  if (['FNOL', 'UNDER_REVIEW', 'AWAITING_DOCS'].includes(status)) return 'secondary';
  return 'destructive';
};

export const columns: ColumnDef<Claim>[] = [
  { 
    accessorKey: "claim_number", 
    header: "Claim #",
    cell: ({ row }) => (
      <Button variant="link" asChild className="p-0 font-medium h-auto">
        <Link href={`/claims/${row.original.id}`}>{row.original.claim_number}</Link>
      </Button>
    )
  },
  { accessorKey: "policy_number", header: "Policy #" },
  { accessorKey: "claimant_name", header: "Claimant" },
  { 
    accessorKey: "status", 
    header: "Status",
    cell: ({ row }) => {
        const status = row.original.status;
        const value = typeof status === 'object' ? status.value : status;
        const label = typeof status === 'object' ? status.label : row.original.status_display;
        return <Badge variant={getStatusBadgeVariant(value)}>{label}</Badge>
    }
  },
  { 
    accessorKey: "date_of_loss", 
    header: "Date of Loss",
    cell: ({ row }) => new Date(row.original.date_of_loss).toLocaleDateString()
  },
  { 
    accessorKey: "estimated_loss_amount", 
    header: "Est. Loss (KES)",
    cell: ({ row }) => row.original.estimated_loss_amount ? `KES ${Number(row.original.estimated_loss_amount).toLocaleString()}` : 'N/A'
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <Button asChild variant="outline" size="sm">
        <Link href={`/claims/${row.original.id}`}>View Details</Link>
      </Button>
    ),
  },
]