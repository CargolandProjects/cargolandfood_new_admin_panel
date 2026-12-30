"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Download, MoreVertical, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import Pagination from "@/components/vendor/Pagination";

import { useVendor } from "@/lib/hooks/queries/useVendor";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import VendorPromoTable from "./VendorPromoTable";
import { useVendorPromotions } from "@/lib/hooks/queries/usePromo";
import { Promotion } from "@/lib/services/promo.service";
import { useDeletePromo } from "@/lib/hooks/mutations/useMutatePromo";
import { exportToExcel, type ExportColumn } from "@/lib/utils/exportExcel";

export type MenuAction = "view" | "edit" | "delete";
export type ActiveFlow = "Promo" | "Coupons";

const PROMO_EXPORT_COLUMNS: ExportColumn<Promotion>[] = [
  { header: "Campaign Name", accessor: (p) => p.campaignName },
  { header: "Promo ID", accessor: (p) => p.id },
  { header: "Start Time", accessor: (p) => p.startTime ?? "" },
  { header: "End Time", accessor: (p) => p.endTime ?? "" },
  { header: "Start Date", accessor: (p) => p.startDate },
  { header: "End Date", accessor: (p) => p.endDate },
  { header: "Discount (%)", accessor: (p) => p.percentageValue },
  { header: "Status", accessor: (p) => p.status },
];

export default function VendorPromoManagement({
  vendorId,
}: {
  vendorId: string;
}) {
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [deletingId, setDeletingId] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data, isLoading, isError, isSuccess, refetch } =
    useVendorPromotions(vendorId);
  const { data: vendor } = useVendor(vendorId);
  const { mutate: deletePromo } = useDeletePromo();

  const items = data?.data ?? [];

  // Safe pagination: works now without backend pagination and automatically
  // starts working once `data.pagination` is added to the response.
  const pagination = (
    data as { pagination?: { totalPages?: number } } | undefined
  )?.pagination;
  const totalPages = pagination?.totalPages ?? 1;


  const handleAction = (action: MenuAction, promo?: Promotion) => {
    if (action === "view") {
      if (!promo) return;
      setSelectedId(promo?.id);
    }

    if (action === "edit") {
      if (!promo?.id) return;
      router.push(
        `/vendor-management/${vendorId}/promotion/create-promotion?action=Edit&zoneId=${promo.zoneId}&promoId=${promo.id}`,
      );
    }

    if (action === "delete") {
      if (!promo?.id) return;
      setDeletingId(promo.id);
      deletePromo(
        { vendorId, promoId: promo.id },
        {
          onSettled: () => {
            setDeletingId("");
          },
        },
      );
    }
  };

  const routeToCreate = (flow: ActiveFlow) => {
    if (!vendor?.zoneId) {
      toast.error("zoneId not found");
      return;
    }

    if (flow === "Promo")
      router.push(
        `/vendor-management/${vendorId}/promotion/create-promotion?zoneId=${vendor.zoneId}`,
      );
  };

  const handleExport = () => {
    exportToExcel({
      data: items,
      columns: PROMO_EXPORT_COLUMNS,
      filename: `vendor-${vendorId}-promotions`,
      sheetName: "Promotions",
    });
  };

  return (
    <div className="space-y-4 md:space-y-6 pb-10">
      {/* Top bar */}
      <div className="flex items-center justify-between ">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="h-auto gap-1 rounded-md border-gray-200 p-2 text-xs text-neutral-500"
          >
            <ArrowLeft className="size-4" />
            Back
          </Button>
          <h1 className="text-base font-bold">All Promotions</h1>
        </div>

        <div className="flex max-sm:hidden gap-2">
          <Button
            onClick={() => routeToCreate("Promo")}
            className="p-2.5 h-fit text-base font-medium leading-6 rounded-sm bg-primary"
          >
            Create Promo
          </Button>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger className="sm:hidden">
            <Button
              variant="outline"
              className="size-10 hover:bg-gray-100 text-gray-700 rounded-[8px]"
            >
              <MoreVertical className="h-4 w-4" />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="md:hidden w-23.5! px-2 min-w-[110px] rounded-[8px]"
          >
            <DropdownMenuItem
              className="text-xs font-medium cursor-pointer  text-gray-500"
              onClick={() => routeToCreate("Promo")}
            >
              Create Promo
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Toolbar */}
      <div className="border rounded-[16px]">
        <div className="p-4 flex gap-2 max-md:flex-col justify-between md:items-center">
          <div className="relative w-full md:max-w-91">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/60" />
            <input
              type="text"
              placeholder="Search by name, email or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-black/20 rounded-full text-[13px] text-black placeholder:text-black/40 focus:outline-none focus:border-black/40"
            />
          </div>

          <div className="flex gap-2">
            <Button
              variant="ghost"
              onClick={handleExport}
              className="p-2 text-[10px] font-medium gap-1.5 border border-gray-100"
            >
              <Download className="size-4" />
              Export
            </Button>
          </div>
        </div>

        {/* Table */}
        <div>
          <VendorPromoTable
            items={items}
            isLoading={isLoading}
            deletingId={deletingId}
            isSuccess={isSuccess}
            isError={isError}
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            onRetry={refetch}
            onAction={handleAction}
          />

          {isSuccess && totalPages > 1 && (
            <div className="px-4 py-3">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
