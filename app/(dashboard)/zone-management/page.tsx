"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Plus, Search } from "lucide-react";

import StatCard from "@/components/dashboard/StatCard";
import Pagination from "@/components/vendor/Pagination";
import ConfirmDialog from "@/components/ConfirmDialog";
import SearchZoneModal from "@/components/zone-management/SearchZoneModal";
import ZonesTable from "@/components/zone-management/ZonesTable";

import { Button } from "@/components/ui/button";

import { useDebounce } from "@/lib/hooks/useDebounce";
import { useAllZones, useZonesStats } from "@/lib/hooks/queries/useZone";
import {
  useDeleteZone,
  useToggleZoneStatus,
} from "@/lib/hooks/mutations/useMutateZone";
import { exportToExcel, type ExportColumn } from "@/lib/utils/exportExcel";
import type { Zone, ZonePriority } from "@/lib/services/zone.service";

const PRIORITY_TO_ENUM: Record<number, ZonePriority> = {
  1: "LOW",
  2: "MEDIUM",
  3: "HIGH",
  4: "HIGHEST",
};

const ZONE_EXPORT_COLUMNS: ExportColumn<Zone>[] = [
  { header: "Zone ID", accessor: (z) => z.id },
  { header: "Zone Name", accessor: (z) => z.zoneName },
  { header: "Zone Type", accessor: (z) => z.zoneType },
  {
    header: "Priority",
    accessor: (z) => PRIORITY_TO_ENUM[z.priority] ?? z.priority,
  },
  {
    header: "Status",
    accessor: (z) => (z.isActive ? "Active" : "Inactive"),
  },
  { header: "Country", accessor: (z) => z.country },
  { header: "State", accessor: (z) => z.state },
  { header: "City", accessor: (z) => z.city },
  { header: "Base Fee", accessor: (z) => z.baseDeliveryFee },
  { header: "Fee/KM", accessor: (z) => z.deliveryFeePerKm },
  { header: "Avg ETA (mins)", accessor: (z) => z.averageEtaMinutes },
];

export default function ZoneManagementPage() {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery);

  const [showSearchModal, setShowSearchModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Zone | null>(null);
  const [activeStatusId, setActiveStatusId] = useState<string | null>(null);

  const tableRef = useRef<HTMLDivElement>(null);

  const { data: stats, isLoading: isStatsLoading } = useZonesStats();

  const { data, isLoading, isSuccess, isError, refetch, isFetching } =
    useAllZones({
      page: currentPage,
      limit: 10,
      search: debouncedSearch || undefined,
    });

  // Separate broad fetch for the Search Zone modal so it can test all zones
  const { data: allZonesData } = useAllZones({ page: 1, limit: 500 });

  const zones = data?.data ?? [];
  const meta = data?.meta;
  const totalPages = meta?.totalPages ?? 1;
  const totalItems = meta?.totalItems ?? 0;

  const { mutate: toggleStatus, isPending: isToggling } = useToggleZoneStatus();
  const { mutate: deleteZone, isPending: isDeleting } = useDeleteZone();

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleToggleStatus = (zoneId: string) => {
    setActiveStatusId(zoneId);
    toggleStatus(zoneId, {
      onSettled: () => {
        setActiveStatusId(null);
        refetch();
      },
    });
  };

  const handleView = (zone: Zone) => {
    router.push(`/zone-management/${zone.id}`);
  };

  const handleDelete = (zone: Zone) => {
    setDeleteTarget(zone);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteZone(deleteTarget.id, {
      onSuccess: () => {
        setDeleteTarget(null);
        refetch();
      },
    });
  };

  const handleExport = () => {
    exportToExcel({
      data: zones,
      columns: ZONE_EXPORT_COLUMNS,
      filename: "zones",
      sheetName: "Zones",
    });
  };

  return (
    <div>
      {/* <h1 className="text-xl font-bold text-gray-900">Zones</h1> */}

      {/* Stat Cards */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Zones"
          loading={isStatsLoading}
          value={stats?.totalZones?.toLocaleString() ?? "0"}
          subtext="Zones"
        />
        <StatCard
          title="Active Zones"
          loading={isStatsLoading}
          value={stats?.activeZones?.toLocaleString() ?? "0"}
          subtext="Zones"
        />
        <StatCard
          title="Zones With High Priority"
          loading={isStatsLoading}
          value={stats?.highPriorityZones?.toLocaleString() ?? "0"}
          subtext="Zones"
        />
        <StatCard
          title="Zones with Low Priority"
          loading={isStatsLoading}
          value={stats?.lowPriorityZones?.toLocaleString() ?? "0"}
          subtext="Zones"
        />
      </div>

      {/* Zone List */}
      <div
        ref={tableRef}
        className="mt-5 rounded-[16px] border bg-white p-6 shadow-sm scroll-mt-4"
      >
        <div className="mb-6 flex items-center gap-2">
          <h2 className="text-[13px] font-bold uppercase tracking-wider text-gray-900">
            Zone list
          </h2>
          <span className="rounded bg-orange-100 px-2 py-1 text-[11px] font-bold text-orange-700">
            {totalItems || zones.length}
          </span>
        </div>

        {/* Controls */}
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-black/60" />
            <input
              type="text"
              placeholder="Search by zone name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-black/20 bg-white py-2.5 pl-11 pr-4 text-[13px] text-black placeholder:text-black/40 focus:border-black/40 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowSearchModal(true)}
              className="gap-2 border-orange-200 bg-orange-50 text-orange-600 hover:bg-orange-100 hover:text-orange-600"
            >
              <Search className="size-4" />
              Search Zone
            </Button>

            <Button variant="outline" onClick={handleExport} className="gap-2">
              <Download className="size-4" />
              Export
            </Button>

            <Button
              onClick={() => router.push("/zone-management/create")}
              className="gap-2 bg-[#FDE7DA] text-[#F05A00] hover:bg-[#fcd5be]"
            >
              <Plus className="size-4" />
              Create New Zone
            </Button>
          </div>
        </div>

        {/* Table */}
        <div
          className={`overflow-x-auto ${
            isFetching && !isLoading ? "opacity-60 transition-opacity" : ""
          }`}
        >
          <ZonesTable
            zones={zones}
            activeStatusId={activeStatusId}
            isToggling={isToggling}
            isLoading={isLoading}
            isSuccess={isSuccess}
            isError={isError}
            onRetry={refetch}
            onToggleStatus={handleToggleStatus}
            onView={handleView}
            onDelete={handleDelete}
          />
        </div>

        {/* Pagination */}
        {isSuccess && totalPages > 1 && (
          <div className="mt-6 border-t border-gray-200 px-4 py-3">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              isFetching={isFetching}
            />
          </div>
        )}
      </div>

      {/* Search Zone Modal */}
      <SearchZoneModal
        isOpen={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        zones={allZonesData?.data ?? zones}
      />

      {/* Serious Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        variant="serious"
        confirmationKeyword="DELETE"
        title="Delete Zone"
        description={
          <>
            This action cannot be undone. This will permanently delete{" "}
            <span className="font-semibold text-gray-900">
              {deleteTarget?.zoneName}
            </span>{" "}
            and remove its delivery area data.
          </>
        }
        confirmLabel="Delete Zone"
        onConfirm={handleConfirmDelete}
        isPending={isDeleting}
      />
    </div>
  );
}