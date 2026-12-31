"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import MenuTabs, { MenuTab } from "@/components/vendor/menu/MenuTabs";
import { useUserAcquisitionData } from "@/lib/hooks/queries/useUsers";
import { UserAcquisitionCategory } from "@/lib/services/users.service";

const COLORS = {
  orange: "#F05A00",
  peach: "#FBC5A5",
  brown: "#B84500",
};

const formatShortDate = (dateStr: string) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const allConfig = {
  customers: { label: "Customers", color: COLORS.orange },
  vendors: { label: "Vendors", color: COLORS.peach },
  riders: { label: "Riders", color: COLORS.brown },
} satisfies ChartConfig;

const customersConfig = {
  customers: { label: "New customers", color: COLORS.orange },
} satisfies ChartConfig;

const onboardingConfig = {
  registered: { label: "Registered", color: COLORS.peach },
  onboarded: { label: "Onboarded (approved)", color: COLORS.orange },
} satisfies ChartConfig;

export default function DashboardAcquisitionTrend() {
  const now = new Date();
  const [activeCategory, setActiveCategory] =
    useState<UserAcquisitionCategory>("ALL");

  const { data, isLoading, isError } = useUserAcquisitionData({
    page: 1,
    limit: 10,
    month: String(now.getMonth() + 1),
    year: String(now.getFullYear()),
    category: activeCategory,
  });

  const stats = data?.summary;
  const trendData = data?.acquisitionTrend ?? [];

  const counts = {
    all: stats?.allNewUsers ?? 0,
    customers: stats?.newCustomers ?? 0,
    vendors: stats?.vendorsRegistered ?? 0,
    riders: stats?.ridersRegistered ?? 0,
  };

  const categoryTabs: MenuTab[] = [
    { id: "ALL", name: "All", count: counts.all },
    { id: "CUSTOMERS", name: "Customers", count: counts.customers },
    { id: "VENDORS", name: "Vendors", count: counts.vendors },
    { id: "RIDERS", name: "Riders", count: counts.riders },
  ];

  return (
    <div className="bg-white rounded-[24px] border border-gray-100 shadow-sm p-5 min-w-0">
      <div className="border-b pb-3 mb-4">
        <h3 className="text-base font-semibold text-gray-900">
          Acquisition trend
        </h3>
      </div>

      <div className="mb-4 min-w-0">
        <MenuTabs
          tabs={categoryTabs}
          activeTab={activeCategory}
          onChange={(id) => setActiveCategory(id as UserAcquisitionCategory)}
        />
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-gray-600 mb-4">
        {activeCategory === "ALL" && (
          <>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F05A00]" />
              Customers
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FBC5A5]" />
              Vendors
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#B84500]" />
              Riders
            </span>
          </>
        )}
        {activeCategory === "CUSTOMERS" && (
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F05A00]" />
            New customers
          </span>
        )}
        {(activeCategory === "VENDORS" || activeCategory === "RIDERS") && (
          <>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FBC5A5]" />
              Registered
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F05A00]" />
              Onboarded (approved)
            </span>
          </>
        )}
      </div>

      {isError ? (
        <div className="h-[260px] flex items-center justify-center text-sm text-red-500">
          Failed to load acquisition data.
        </div>
      ) : isLoading ? (
        <div className="h-[260px] flex items-center justify-center text-sm text-gray-400">
          Loading...
        </div>
      ) : (
        <ChartContainer
          config={
            activeCategory === "ALL"
              ? allConfig
              : activeCategory === "CUSTOMERS"
                ? customersConfig
                : onboardingConfig
          }
          className="h-[260px] w-full min-w-0"
        >
          {activeCategory === "ALL" ? (
            <BarChart
              data={trendData}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid vertical={false} stroke="#F3F4F6" />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={formatShortDate}
                interval="preserveStartEnd"
                tick={{ fontSize: 11, fill: "#6B7280" }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "#6B7280" }}
                width={28}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey="customers"
                stackId="a"
                fill={COLORS.orange}
                maxBarSize={28}
              />
              <Bar
                dataKey="vendors"
                stackId="a"
                fill={COLORS.peach}
                maxBarSize={28}
              />
              <Bar
                dataKey="riders"
                stackId="a"
                fill={COLORS.brown}
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          ) : activeCategory === "CUSTOMERS" ? (
            <BarChart
              data={trendData}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid vertical={false} stroke="#F3F4F6" />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={formatShortDate}
                interval="preserveStartEnd"
                tick={{ fontSize: 11, fill: "#6B7280" }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "#6B7280" }}
                width={28}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey="customers"
                fill={COLORS.orange}
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          ) : (
            <BarChart
              data={trendData}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid vertical={false} stroke="#F3F4F6" />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={formatShortDate}
                interval="preserveStartEnd"
                tick={{ fontSize: 11, fill: "#6B7280" }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "#6B7280" }}
                width={28}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey="registered"
                fill={COLORS.peach}
                radius={[4, 4, 0, 0]}
                maxBarSize={20}
              />
              <Bar
                dataKey="onboarded"
                fill={COLORS.orange}
                radius={[4, 4, 0, 0]}
                maxBarSize={20}
              />
            </BarChart>
          )}
        </ChartContainer>
      )}
    </div>
  );
}
