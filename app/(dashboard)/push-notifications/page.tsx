"use client";

import { useState } from "react";
import { motion } from "motion/react";
import StatCard from "@/components/dashboard/StatCard";
import MenuTabs from "@/components/vendor/menu/MenuTabs";
import { Button } from "@/components/ui/button";
import { Download, SlidersHorizontal, SortDesc } from "lucide-react";
import Pagination from "@/components/vendor/Pagination";
import PushNotifications from "@/components/push notifications/PushNotifications";

const tabs = [
  { id: "campaigns", label: "Campaigns" },
  { id: "settings", label: "Settings" },
] as const;

type Tab = (typeof tabs)[number];

const menuTabs = [
  { id: "all", name: "All", count: 16 },
  { id: "Published", name: "Published", count: 16 },
  { id: "Scheduled", name: "Scheduled", count: 0 },
  { id: "Canceled", name: "Canceled", count: 0 },
];

export default function PushNotificationsPage() {
  const [activeView, setActiveView] = useState<Tab["id"]>("campaigns");
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [open, setOpen] = useState(false);

  const isLoading = false;
  const isSuccess = true;
  //  const pagination = data?.pagination;
  const totalPages = 5;

  return (
    <div className="">
      <div className="flex w-full border-b border-gray-200">
        {/* role="tablist" tells screen readers this is a set of tabs */}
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

                {/* The Sliding Underline */}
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
        <div>
          {/*  Stat cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            <StatCard
              title="Total Campaigns"
              loading={isLoading}
              value={"21"}
              color="text-green-500"
              footerLabel="Total Size"
            />
            <StatCard
              title="Published"
              loading={isLoading}
              value={"5"}
              color="text-green-500"
              footerLabel="Joined this month"
            />
            <StatCard
              title="Scheduled"
              loading={isLoading}
              value={"5"}
              color="text-green-500"
              footerLabel="Total Size"
            />
            <StatCard
              title="General campaigns"
              loading={isLoading}
              value={"10"}
              color="text-green-500"
              footerLabel="Total Size"
            />
            <StatCard
              title="Vendor & menu promotions"
              loading={isLoading}
              value={"10"}
              color="text-green-500"
              footerLabel="Total Size"
            />
          </div>

          <div className="mt-10 mb-4 flex justify-between">
            <MenuTabs
              tabs={menuTabs}
              onChange={setActiveTab}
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
          <div className="border rounded-[16px]">
            {/* search & action buttons */}
            <div className="p-4 flex gap-2 max-md:flex-col justify-between md:items-center">
              <div className="relative w-full md:max-w-91">
                <search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/60" />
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
                  className="p-2 text-[10px] font-medium gap-1.5 border border-gray-100"
                >
                  <SlidersHorizontal className="size-4" />
                  Filter
                </Button>
                <Button
                  variant="ghost"
                  className="p-2 text-[10px] font-medium gap-1.5 border border-gray-100"
                >
                  <SortDesc className="size-4" />
                  Sort By
                </Button>
                <Button
                  variant="ghost"
                  className="p-2 text-[10px] font-medium gap-1.5 border border-gray-100"
                >
                  <Download className="size-4" />
                  Export
                </Button>
              </div>
            </div>

            {/* Table */}
            <div>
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
