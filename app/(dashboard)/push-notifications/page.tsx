"use client";

import { useEffect, useMemo, useRef, useState } from "react"; // Import useMemo
import { motion } from "motion/react";
import StatCard from "@/components/dashboard/StatCard";
import MenuTabs, { MenuTab } from "@/components/vendor/menu/MenuTabs"; // Assuming MenuTab type is exported here
import { Button } from "@/components/ui/button";
import { Download, Search, SlidersHorizontal, SortDesc } from "lucide-react"; // Fixed Search import
import Pagination from "@/components/vendor/Pagination";
import PushNotifications from "@/components/push notifications/PushNotifications";
import {
  useAllPushNotifs,
  useCampaignStats,
} from "@/lib/hooks/queries/useCampaign";
import PushNotificationsTable from "@/components/push notifications/PushNotificationsTable";

const tabs = [
  { id: "campaigns", label: "Campaigns" },
  { id: "settings", label: "Settings" },
] as const;

type Tab = (typeof tabs)[number];

export default function PushNotificationsPage() {
  const [activeView, setActiveView] = useState<Tab["id"]>("campaigns");
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const tableRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  const { data: stats, isLoading: isStatsLoading } = useCampaignStats();
  const { data, isLoading, isError, isSuccess, refetch } =
    useAllPushNotifs(currentPage);

  const pagination = data?.pagination;
  const totalPages = pagination?.totalPages ?? 1;
  const pushNotifs = data?.data ?? [];

  // ── 2. DYNAMIC MENU TABS ──
  const dynamicMenuTabs: MenuTab[] = useMemo(() => {
    let publishedCount = 0;
    let scheduledCount = 0;
    let canceledCount = 0;

    pushNotifs.forEach((notif) => {
      if (notif.status === "SENT") publishedCount++;
      if (notif.status === "SCHEDULED") scheduledCount++;
      // If you add "CANCELED" to your CampaignStatus type in the future:
      if ((notif.status as string) === "CANCELED") canceledCount++;
    });

    return [
      { id: "all", name: "All", count: pagination?.total ?? pushNotifs.length },
      { id: "Published", name: "Published", count: publishedCount },
      { id: "Scheduled", name: "Scheduled", count: scheduledCount },
      { id: "Canceled", name: "Canceled", count: canceledCount },
    ];
  }, [pushNotifs, pagination?.total]);

  // ── 3. OPTIONAL: Filter Table by Active Tab ──
  const filteredPushNotifs = useMemo(() => {
    if (activeTab === "all") return pushNotifs;
    if (activeTab === "Published")
      return pushNotifs.filter((n) => n.status === "SENT");
    if (activeTab === "Scheduled")
      return pushNotifs.filter((n) => n.status === "SCHEDULED");
    if (activeTab === "Canceled")
      return pushNotifs.filter((n) => (n.status as string) === "CANCELED");
    return pushNotifs;
  }, [pushNotifs, activeTab]);

  // 1. Scroll to top when page changes
  useEffect(() => {
    // Skip the first render so it doesn't auto-scroll when the page first loads
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // Smoothly scroll to the table
    if (tableRef.current) {
      tableRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [currentPage]);

  return (
    <div className="">
      <div className="flex w-full border-b border-gray-200">
        <div role="tablist" aria-label="Page sections" className="flex gap-8">
          {tabs.map((tab) => {
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveView(tab.id)}
                className={`relative pb-3 text-lg font-medium transition-colors ${
                  isActive
                    ? "text-orange-500"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label}
                {isActive && (
                  <motion.div
                    layoutId="active-tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-[3px] bg-orange-500"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {activeView === "campaigns" && (
        <div className="mt-5.5">
          {/* Stat cards mapped to dynamic data */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            <StatCard
              title="Total Campaigns"
              loading={isStatsLoading}
              value={String(stats?.totalCampaigns)}
              color="text-green-500"
            />
            <StatCard
              title="Published"
              loading={isStatsLoading}
              value={String(stats?.totalPublished)}
              color="text-green-500"
            />
            <StatCard
              title="Scheduled"
              loading={isStatsLoading}
              value={String(stats?.totalScheduled)}
              color="text-green-500"
            />
            <StatCard
              title="General campaigns"
              loading={isStatsLoading}
              value={String(stats?.totalGeneralCampaigns)}
              color="text-green-500"
            />
            <StatCard
              title="Vendor & menu promotions"
              loading={isStatsLoading}
              value={String(stats?.totalVendorMenuPromotions)}
              color="text-green-500"
            />
          </div>

          <div className="mt-10 mb-4 flex justify-between gap-4">
            <MenuTabs
              tabs={dynamicMenuTabs}
              onChange={(tabId) => {
                setActiveTab(tabId);
                setCurrentPage(1); // Reset page on tab change
              }}
              activeTab={activeTab}
            />

            <Button
              onClick={() => setOpen(true)}
              className="p-2.5 h-auto text-base font-medium leading-5 rounded-md bg-primary"
            >
              Create Push Notification
            </Button>
          </div>

          {/* Toolbar */}
          <div ref={tableRef} className="border rounded-[16px] scroll-mt-4">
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
            <div>
              <PushNotificationsTable
                pNotifs={filteredPushNotifs} // Pass the filtered data here!
                isLoading={isLoading}
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                isSuccess={isSuccess}
                isError={isError}
                onRetry={refetch}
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
      )}

      <PushNotifications open={open} onOpenChange={setOpen} />
    </div>
  );
}
