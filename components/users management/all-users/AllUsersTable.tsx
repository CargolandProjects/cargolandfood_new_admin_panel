"use client";

import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { User, UserStatus } from "@/lib/services/users.service";
import TableError from "@/components/vendor/VendorTableError";

interface AllUsersTableProps {
  data: User[];
  isLoading?: boolean;
  isSuccess?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

const STATUS_STYLES: Record<
  UserStatus,
  { container: string; dot: string; label: string }
> = {
  Active: {
    container: "bg-[#E6F4EA] text-[#328420]",
    dot: "bg-[#1FA84A]",
    label: "Active",
  },
  Pending: {
    container: "bg-[#FEF3EB] text-[#B64504]",
    dot: "bg-[#B64504]",
    label: "Pending",
  },
  Rejected: {
    container: "bg-[#FDECEC] text-[#DF1C41]",
    dot: "bg-[#DF1C41]",
    label: "Declined",
  },
};

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

const formatJoinedDate = (dateStr: string) => {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "—";
  // en-CA outputs YYYY-MM-DD
  return date.toLocaleDateString("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};

const TableLoadingSkeleton = () => {
  return (
    <>
      {Array.from({ length: 10 }).map((_, index) => (
        <TableRow key={index} className="border-b border-gray-50 align-middle">
          {/* 1. User (Avatar + Name + Email) */}
          <TableCell className="pl-6 py-4">
            <div className="flex items-center gap-3">
              <Skeleton className="h-9 w-9 rounded-full" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-28 rounded-md" />
                <Skeleton className="h-3 w-36 rounded-md" />
              </div>
            </div>
          </TableCell>

          {/* 2. Role */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-28 rounded-md" />
          </TableCell>

          {/* 3. Orders */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-10 rounded-md" />
          </TableCell>

          {/* 4. Joined */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-20 rounded-md" />
          </TableCell>

          {/* 5. Status */}
          <TableCell className="py-4">
            <Skeleton className="h-6 w-20 rounded-[4px]" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
};

export default function AllUsersTable({
  data,
  isLoading,
  isSuccess,
  isError,
  onRetry,
}: AllUsersTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="border-b border-gray-100 bg-[#FAFAFA] hover:bg-[#FAFAFA]">
          <TableHead className="pl-6 py-3 text-xs font-medium text-gray-500">
            User
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Role
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Orders
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Joined
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Status
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {isLoading && <TableLoadingSkeleton />}

        {isError && (
          <TableError colSpan={5} onRetry={onRetry} isRetrying={isLoading} />
        )}

        {isSuccess && data.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell
              colSpan={5}
              className="h-40 text-center text-sm text-gray-500"
            >
              No users found.
            </TableCell>
          </TableRow>
        )}

        {!isLoading &&
          isSuccess &&
          data.map((user) => {
            const statusStyle =
              STATUS_STYLES[user.status] ?? {
                container: "bg-gray-100 text-gray-600",
                dot: "bg-gray-400",
                label: user.status,
              };

            return (
              <React.Fragment key={user.id}>
                <TableRow className="border-b border-gray-50 align-middle hover:bg-gray-50/60">
                  {/* User column */}
                  <TableCell className="pl-6 py-4">
                    <div className="flex items-center gap-3">
                      {user.avatarUrl ? (
                        <img
                          src={user.avatarUrl}
                          alt={user.name}
                          className="h-9 w-9 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FDE7DA] text-xs font-semibold text-[#B64504]">
                          {getInitials(user.name)}
                        </div>
                      )}
                      <div className="min-w-0 leading-tight">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {user.name}
                        </p>
                        <p className="text-xs text-gray-400 truncate mt-0.5">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  {/* Role */}
                  <TableCell className="py-4 text-sm font-medium text-neutral-700">
                    {user.role}
                  </TableCell>

                  {/* Orders */}
                  <TableCell className="py-4 text-sm font-medium text-neutral-700">
                    {user.orders.toLocaleString()}
                  </TableCell>

                  {/* Joined */}
                  <TableCell className="py-4 text-sm font-medium text-neutral-500">
                    {formatJoinedDate(user.joinedAt)}
                  </TableCell>

                  {/* Status */}
                  <TableCell className="py-4">
                    <span
                      className={`${statusStyle.container} inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-xs font-medium`}
                    >
                      <span
                        className={`${statusStyle.dot} h-1.5 w-1.5 rounded-full`}
                      />
                      {statusStyle.label}
                    </span>
                  </TableCell>
                </TableRow>
              </React.Fragment>
            );
          })}
      </TableBody>
    </Table>
  );
}