"use client"

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table"
import { Customer } from "@/types/api"
import { MoreHorizontal, Edit, Trash2, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { DeleteCustomerDialog } from "./delete-customer-dialog";

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

const getKycBadgeVariant = (statusValue: string): BadgeVariant => {
  switch (statusValue) {
    case 'VERIFIED':
      return 'default'; // A green-like badge for success
    case 'PENDING':
      return 'secondary'; // A neutral or yellowish badge
    case 'REJECTED':
      return 'destructive'; // A red badge for failure
    default:
      return 'outline';
  }
};

export const columns: ColumnDef<Customer>[] = [
  {
    accessorKey: "customer_number",
    header: "Customer #",
    cell: ({ row }) => (
        <div className="font-mono">{row.getValue("customer_number")}</div>
    )
  },
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => {
      const customer = row.original;
      const fullName = `${customer.first_name || ''} ${customer.last_name || ''}`.trim();
      return (
        <div className="font-medium">{fullName}</div>
      );
    }
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => {
      const email = row.getValue("email") as string;
      return email ? <a href={`mailto:${email}`} className="hover:underline">{email}</a> : <span className="text-muted-foreground">N/A</span>;
    }
  },
  {
    accessorKey: "phone",
    header: "Phone",
  },
  {
    accessorKey: "kyc_status",
    header: "KYC Status",
    cell: ({ row }) => {
      const kyc = row.original.kyc_status;
      // Handle cases where kyc might be a string or object from different API responses
      const value = typeof kyc === 'object' && kyc !== null ? kyc.value : kyc as string;
      const label = typeof kyc === 'object' && kyc !== null ? kyc.label : kyc as string;
      
      if (!value) return null;

      return <Badge variant={getKycBadgeVariant(value)}>{label}</Badge>
    }
  },
  {
    accessorKey: "assigned_agent",
    header: "Assigned Agent",
    cell: ({ row }) => {
        const agent = row.original.assigned_agent;
        return agent ? `${agent.first_name || ''} ${agent.last_name || ''}`.trim() : <span className="text-muted-foreground">N/A</span>;
    }
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const customer = row.original;
      const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
 
      return (
        <>
          <DeleteCustomerDialog
            isOpen={isDeleteDialogOpen}
            setIsOpen={setDeleteDialogOpen}
            customerId={customer.id}
            customerName={`${customer.first_name} ${customer.last_name}`}
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link href={`/customers/${customer.id}`}>
                  <Eye className="mr-2 h-4 w-4" /> View Details
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/customers/${customer.id}/edit`}>
                  <Edit className="mr-2 h-4 w-4" /> Edit Customer
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="text-destructive focus:text-destructive"
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 className="mr-2 h-4 w-4" /> Delete Customer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      )
    },
  },
]