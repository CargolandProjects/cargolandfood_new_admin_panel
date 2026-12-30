"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Download, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import Pagination from "@/components/vendor/Pagination";
import MenuTabs, { type MenuTab } from "@/components/vendor/menu/MenuTabs";
import MenuTable from "@/components/vendor/menu/MenuTable";
import { useVendorMenu } from "@/lib/hooks/queries/useVendor";
import { useDeleteMenuItem } from "@/lib/hooks/mutations/useVendorMenu";
import { exportToExcel, type ExportColumn } from "@/lib/utils/exportExcel";
import type { MenuItem } from "@/lib/services/vendor.service";

export type MenuAction = "view" | "edit" | "delete";

const MENU_EXPORT_COLUMNS: ExportColumn<MenuItem>[] = [
  { header: "Name", accessor: (i) => i.name },
  { header: "Category", accessor: (i) => i.category?.name ?? "" },
  { header: "Description", accessor: (i) => i.description ?? "" },
  { header: "Price", accessor: (i) => Number(i.price) },
  {
    header: "Add-ons",
    accessor: (i) => (i.addons ?? []).map((a) => a.name).join(", "),
  },
  {
    header: "Sizes",
    accessor: (i) => (i.sizes ?? []).map((s) => s.name).join(", "),
  },
];

export default function VendorMenuPage({ vendorId }: { vendorId: string }) {
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [deletingId, setDeletingId] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data, isLoading, isError, isSuccess, refetch } =
    useVendorMenu(vendorId);
  const { mutate: deleteMenu } = useDeleteMenuItem();

  const router = useRouter();
  const searchParams = useSearchParams();
  const menuId = searchParams.get("menuId");

  useEffect(() => {
    if (!menuId) return;
    setSelectedId(menuId);
  }, [menuId]);

  const items = data?.data ?? [];

  // Safe pagination: defaults to 1 when API doesn't return pagination.
  const pagination = (
    data as { pagination?: { totalPages?: number } } | undefined
  )?.pagination;
  const totalPages = pagination?.totalPages ?? 1;

  // Derive tabs from current items; swap for a dedicated categories endpoint later
  const tabs: MenuTab[] = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>();
    let total = 0;
    items.forEach((item) => {
      total += 1;
      if (!item.category) return;
      const existing = counts.get(item.category.id);
      counts.set(item.category.id, {
        name: item.category.name,
        count: (existing?.count ?? 0) + 1,
      });
    });

    return [
      { id: "all", name: "All", count: total },
      ...Array.from(counts.entries()).map(([id, v]) => ({
        id,
        name: v.name,
        count: v.count,
      })),
    ];
  }, [items]);

  const handleAction = (action: MenuAction, menuId?: string) => {
    if (action === "view") {
      if (!menuId) return;
      setSelectedId(menuId);
    }

    if (action === "edit") {
      if (!menuId) return;
      router.push(
        `/vendor-management/${vendorId}/menu/create-menu?action=Edit&menuId=${menuId}`,
      );
    }

    if (action === "delete") {
      if (!menuId) return;
      setDeletingId(menuId);
      deleteMenu(
        { vendorId, menuId },
        {
          onSettled: () => {
            setDeletingId("");
          },
        },
      );
    }
  };

  const handleExport = () => {
    exportToExcel({
      data: items,
      columns: MENU_EXPORT_COLUMNS,
      filename: `vendor-${vendorId}-menu`,
      sheetName: "Menu",
    });
  };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="h-auto gap-1 rounded-md border-gray-200 p-2 text-xs text-neutral-500"
          >
            <ArrowLeft className="size-4" />
            Back
          </Button>
          <h1 className="text-base font-bold">All Menu</h1>
        </div>

        <Button
          onClick={() =>
            router.push(`/vendor-management/${vendorId}/menu/create-menu?`)
          }
          className="p-2.5 h-auto text-base font-medium leading-5 rounded-md bg-primary"
        >
          Create Menu
        </Button>
      </div>

      {/* Tabs */}
      <MenuTabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={(id) => {
          setActiveTab(id);
          setCurrentPage(1);
        }}
      />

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
          <MenuTable
            items={items}
            isLoading={isLoading}
            deletingId={deletingId}
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            isSuccess={isSuccess}
            isError={isError}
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
