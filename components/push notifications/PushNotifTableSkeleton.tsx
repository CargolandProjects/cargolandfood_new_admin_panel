import React from "react";
import { TableCell, TableRow } from "../ui/table";
import { Skeleton } from "../ui/skeleton";

const PushNotifTableSkeleton = () => {
  return (
    <>
      {Array.from({ length: 5 }).map((_, index) => (
        <TableRow key={index} className="border-b border-gray-50 align-top">
          {/* 1. Checkbox */}
          <TableCell className="pl-6 pt-5">
            <Skeleton className="h-4 w-4 rounded-sm" />
          </TableCell>

          {/* 2. Campaign (Title & Message) */}
          <TableCell className="py-4">
            <div className="min-w-0 leading-tight space-y-2">
              <Skeleton className="h-4 w-32 rounded-md" />
              <Skeleton className="h-3 w-48 rounded-md" />
            </div>
          </TableCell>

          {/* 3. Type */}
          <TableCell className="py-4">
            <Skeleton className="h-5 w-20 rounded-[4px]" />
          </TableCell>

          {/* 4. Zone */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-24 rounded-md" />
          </TableCell>

          {/* 5. Promoting */}
          <TableCell className="max-w-55 py-4">
            <Skeleton className="h-4 w-28 rounded-md" />
          </TableCell>

          {/* 6. Status */}
          <TableCell className="py-4">
            <Skeleton className="h-6 w-24 rounded-[4px]" />
          </TableCell>

          {/* 7. Recipients */}
          <TableCell className="py-4 place-items-center">
            <Skeleton className="h-4 w-8 rounded-md" />
          </TableCell>

          {/* 8. Sent or scheduled */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-36 rounded-md" />
          </TableCell>

          {/* 9. Created */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-24 rounded-md" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
};

export default PushNotifTableSkeleton;
