"use client";

import React, { useEffect, useRef, useState } from "react";
import StatCard from "../dashboard/StatCard";
import { useUserAcquisitionData } from "@/lib/hooks/queries/useUsers";
import Pagination from "../vendor/Pagination";
import UserAcquisitionCharts from "./UserAcquisitionCharts";
import { UserAcquisitionCategory } from "@/lib/services/users.service";
import type { AnalyticsPeriod } from "@/app/(dashboard)/users-management/page";
import { Download, Search, SlidersHorizontal, SortDesc } from "lucide-react";
import { Button } from "../ui/button";

interface TrendBadgeProps {
  change: number | null | undefined;
}

const TrendBadge = ({ change }: TrendBadgeProps) => {
  if (change === null || change === undefined) return null;

  const isDown = change < 0;
  const isUp = change > 0;
  const absValue = Math.abs(change);

  if (!isUp && !isDown) {
    return (
      <span className="inline-flex self-center items-center rounded-[6px] bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-500">
        0%
      </span>
    );
  }

  return (
    <span
      className={`inline-flex self-center items-center gap-1 rounded-[6px] px-2 py-1 text-xs font-semibold ${
        isDown ? "bg-[#FDECEC] text-[#DF1C41]" : "bg-[#E6F4EA] text-[#328420]"
      }`}
    >
      <span className="text-[10px] leading-none">{isDown ? "▼" : "▲"}</span>
      {absValue.toFixed(1)}%
    </span>
  );
};

interface UserAcquisitionProps {
  period: AnalyticsPeriod;
  onPeriodChange: (period: AnalyticsPeriod) => void;
}

const UserAcquisition = ({ period, onPeriodChange }: UserAcquisitionProps) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] =
    useState<UserAcquisitionCategory>("ALL");
  const tableRef = useRef<HTMLDivElement>(null);

  // Reset pagination when date scope or category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [period.year, period.month, period.day, activeCategory]);

  const { data, isLoading, isSuccess, isError, refetch, isFetching } =
    useUserAcquisitionData({
      page: currentPage,
      limit: 10,
      month: String(period.month),
      year: String(period.year),
      day: period.day ? String(period.day) : undefined,
      category: activeCategory,
    });

  const stats = data?.summary;
  const trendData = data?.acquisitionTrend ?? [];
  const breakdownData = data?.categoryBreakdown ?? [];
  const totalPages = data?.pagination?.totalPages ?? 1;

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const counts = {
    all: stats?.allNewUsers ?? 0,
    customers: stats?.newCustomers ?? 0,
    vendors: stats?.vendorsRegistered ?? 0,
    riders: stats?.ridersRegistered ?? 0,
  };

  return (
    <div>
      {/* Stat Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
        <StatCard
          title="All new users"
          loading={isLoading}
          value={stats?.allNewUsers?.toLocaleString() ?? "0"}
          subtext={<TrendBadge change={stats?.trends?.allNewUsers} />}
          footerLabel={`${stats?.allRegistered?.toLocaleString() ?? "0"} registered in total`}
        />

        <StatCard
          title="New customers"
          loading={isLoading}
          value={stats?.newCustomers?.toLocaleString() ?? "0"}
          subtext={<TrendBadge change={stats?.trends?.newCustomers} />}
          footerLabel={`${stats?.totalCustomers?.toLocaleString() ?? "0"} registered in total`}
        />

        <StatCard
          title="Vendors registered"
          loading={isLoading}
          value={stats?.vendorsRegistered?.toLocaleString() ?? "0"}
          subtext={<TrendBadge change={stats?.trends?.vendorsRegistered} />}
          footerLabel={`${stats?.vendorsOnboarded?.toLocaleString() ?? 0} onboarded · ${stats?.vendorsPending?.toLocaleString() ?? 0} pending`}
        />

        <StatCard
          title="Riders registered"
          loading={isLoading}
          value={stats?.ridersRegistered?.toLocaleString() ?? "0"}
          subtext={<TrendBadge change={stats?.trends?.ridersRegistered} />}
          footerLabel={`${stats?.ridersOnboarded ?? 0} onboarded · ${stats?.ridersPending ?? 0} pending`}
        />
      </div>

      {/* Charts */}
      <UserAcquisitionCharts
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        counts={counts}
        trendData={trendData}
        breakdownData={breakdownData}
        period={period}
        onPeriodChange={onPeriodChange}
      />

      {/* Table & Pagination */}
      <div ref={tableRef} className="border rounded-[16px] scroll-mt-4 mt-6">
        <div className="p-4 flex gap-2 max-md:flex-col justify-between md:items-center">
          <div className="max-md:flex justify-between">
            <h2 className="my-5 pl-4 text-base font-medium">
              Acquisition records <span className="font-normal">(54 registered)</span>
            </h2>

            {/* <div className="md:hidden flex gap-2">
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
            </div> */}
          </div>

          <div className="flex gap-5">
            {/* search bar */}
            <div className="relative w-full min-w-[298px]! md:max-w-91">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/60" />
              <input
                type="text"
                placeholder="Search by name, email or ID..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1); // Reset page on search
                }}
                className="w-full pl-11 pr-4 h-8 bg-white border border-black/20 rounded-full text-[13px] text-black placeholder:text-black/40 focus:outline-none focus:border-black/40"
              />
            </div>

            {/* <div className="max-md:hidden flex gap-2">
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
            </div> */}
          </div>
        </div>
        <div
          className={
            isFetching && !isLoading ? "opacity-60 transition-opacity" : ""
          }
        >
          {/* <UserAcquisitionTable ... /> */}

          {isSuccess && totalPages > 1 && (
            <div className="px-4 py-3">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                isFetching={isFetching}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserAcquisition;
