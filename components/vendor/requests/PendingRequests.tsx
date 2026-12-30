import { Button } from "@/components/ui/button";
import { Download, Search, SlidersHorizontal, SortDesc } from "lucide-react";
import { useRef, useState } from "react";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { usePendingVendors } from "@/lib/hooks/queries/useVendor";
import PendingVendorsTable from "./PendingVendorsTable";
import { useRouter } from "next/navigation";
import {
  useApproveVendor,
  useRejectVendor,
} from "@/lib/hooks/mutations/useMutateVendor";
import { toast } from "sonner";
import Pagination from "../Pagination";

export type PendingActions = "Approve" | "Reject";

const PendingRequests = ({
  currentPage,
  setCurrentPage,
}: {
  currentPage: number;
  setCurrentPage: (v: number) => void;
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeVendorId, setActiveVendorId] = useState<string | null>(null);
  const debouncedSearch = useDebounce(searchQuery);
  const { data, isLoading, isSuccess, isError, refetch, isFetching } =
    usePendingVendors(currentPage, 10, debouncedSearch);
  const { mutate: approveVendor, isPending: isApproving } = useApproveVendor();
  const { mutate: rejectVendor, isPending: isRejecting } = useRejectVendor();

  const tableRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const pendingVendors = data?.data;
  const pagination = data?.pagination;
  const totalPages = pagination?.totalPages ?? 1

  const handleAction = (action: PendingActions, vendorId: string) => {
    if (!vendorId) {
      toast.error("Missing vendor ID");
      return;
    }
    setActiveVendorId(vendorId);

    if (action === "Approve") {
      console.log("I started executing in the function");
      approveVendor(vendorId, {
        onSettled: () => {
          setActiveVendorId(null);
        },
      });
    }

    if (action === "Reject") {
      rejectVendor(vendorId, {
        onSettled: () => {
          setActiveVendorId(null);
        },
      });
    }
  };

  const handleRowClick = (vendorId: string) => {
    router.push(`/vendor-management/${vendorId}`);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
      {/* Toolbar */}
      <div ref={tableRef} className="mt4 border rounded-[16px] scroll-mt-4">
        <div className="p-4 flex gap-2 max-md:flex-col justify-between md:items-center">
          <div className="relative w-full md:max-w-91">
            {/* Fixed lowercase <search> tag to <Search /> */}
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/60" />
            <input
              type="text"
              placeholder="Search by name, email or ID..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1); // Reset page on search
              }}
              className="w-full pl-11 pr-4 py-3 bg-white border border-black/20 rounded-full text-[13px] text-black placeholder:text-black/40 focus:outline-none focus:border-black/40"
            />
          </div>

          <div className="flex gap-2">
            <Button
              variant="ghost"
              className="p-2 text-[10px] font-medium gap-1.5 border border-gray-100"
            >
              <SlidersHorizontal className="size-4" /> Filter
            </Button>
            <Button
              variant="ghost"
              className="p-2 text-[10px] font-medium gap-1.5 border border-gray-100"
            >
              <SortDesc className="size-4" /> Sort By
            </Button>
            <Button
              variant="ghost"
              className="p-2 text-[10px] font-medium gap-1.5 border border-gray-100"
            >
              <Download className="size-4" /> Export
            </Button>
          </div>
        </div>

        {/* Table */}
        <div
          className={
            isFetching && !isLoading ? "opacity-60 transition-opacity" : ""
          }
        >
          <PendingVendorsTable
            vendors={pendingVendors ?? []}
            isLoading={isLoading}
            isSuccess={isSuccess}
            isError={isError}
            isActions={{ isApproving, isRejecting }}
            onRetry={refetch}
            onAction={handleAction}
            onRowClick={handleRowClick}
            activeId={activeVendorId}
          />

          {isSuccess && totalPages > 1 && (
            <div className="px-4 py-3">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                isFetching={isFetching}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PendingRequests;
