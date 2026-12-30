"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import { Users, ChevronDown } from "lucide-react";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import MenuTabs, { MenuTab } from "@/components/vendor/menu/MenuTabs";
import {
  AcquisitionTrendItem,
  CategoryBreakdownItem,
  UserAcquisitionCategory,
} from "@/lib/services/users.service";
import type { AnalyticsPeriod } from "@/app/(dashboard)/users-management/page";

const COLORS = {
  orange: "#F05A00",
  peach: "#FBC5A5",
  brown: "#B84500",
};

const formatShortDate = (dateStr: string) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

interface ChartsProps {
  activeCategory: UserAcquisitionCategory;
  onCategoryChange: (category: UserAcquisitionCategory) => void;
  counts: {
    all: number;
    customers: number;
    vendors: number;
    riders: number;
  };
  trendData: AcquisitionTrendItem[];
  breakdownData: CategoryBreakdownItem[];
  period: AnalyticsPeriod;
  onPeriodChange: (period: AnalyticsPeriod) => void;
}

export default function UserAcquisitionCharts({
  activeCategory,
  onCategoryChange,
  counts,
  trendData,
  breakdownData,
  period,
  onPeriodChange,
}: ChartsProps) {
  const now = new Date();
  const [calendarOpen, setCalendarOpen] = useState(false);

  const isCurrentMonth =
    period.year === now.getFullYear() && period.month === now.getMonth() + 1;

  const periodLabel = period.day
    ? new Date(period.year, period.month - 1, period.day).toLocaleDateString(
        "en-US",
        { month: "long", day: "numeric", year: "numeric" },
      )
    : new Date(period.year, period.month - 1, 1).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      });

  const handleSelectDate = (date: Date | undefined) => {
    if (!date || date > new Date()) return;
    onPeriodChange({
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
    });
    setCalendarOpen(false);
  };

  const handleClearDay = () => {
    onPeriodChange({ ...period, day: undefined });
    setCalendarOpen(false);
  };

  const categoryTabs: MenuTab[] = [
    { id: "ALL", name: "All", count: counts.all },
    { id: "CUSTOMERS", name: "Customers", count: counts.customers },
    { id: "VENDORS", name: "Vendors", count: counts.vendors },
    { id: "RIDERS", name: "Riders", count: counts.riders },
  ];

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

  const pieData = breakdownData.map((item) => ({
    name:
      item.category === "CUSTOMERS"
        ? "Customers"
        : item.category === "VENDORS"
          ? "Vendors"
          : "Riders",
    value: item.count,
    percentage: item.percentage,
    color:
      item.category === "CUSTOMERS"
        ? COLORS.orange
        : item.category === "VENDORS"
          ? COLORS.peach
          : COLORS.brown,
  }));

  const totalUsers = counts.all || pieData.reduce((acc, i) => acc + i.value, 0);

  return (
    <div className="mt-6 space-y-4 min-w-0">
      {/* Category Selector */}
      <div className="w-full max-w-xl min-w-0">
        <MenuTabs
          tabs={categoryTabs}
          activeTab={activeCategory}
          onChange={(id) => onCategoryChange(id as UserAcquisitionCategory)}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* LEFT: Acquisition trend */}
        <div className="border rounded-[16px] p-5 bg-white min-w-0">
          <div className="border-b pb-3 mb-4">
            <h3 className="text-base font-semibold text-gray-900">
              Acquisition trend
            </h3>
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
        </div>

        {/* RIGHT: User category breakdown */}
        <div className="border rounded-[16px] p-5 bg-white min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF3EB]">
                <Users className="h-5 w-5 text-[#F05A00]" />
              </div>
              <h3 className="text-base font-semibold text-gray-900">
                User category breakdown
              </h3>
            </div>

            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger>
                <Button
                  variant="outline"
                  className="h-9 rounded-full border-gray-200 px-3 text-xs font-medium text-gray-700 gap-1.5"
                >
                  {periodLabel}
                  <ChevronDown className="size-3.5 text-gray-500" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  mode="single"
                  selected={
                    period.day
                      ? new Date(period.year, period.month - 1, period.day)
                      : undefined
                  }
                  onSelect={handleSelectDate}
                  disabled={{ after: new Date() }}
                  defaultMonth={new Date(period.year, period.month - 1, 1)}
                  captionLayout="dropdown"
                  startMonth={new Date(2020, 0)}
                  endMonth={new Date()}
                />
                <div className="flex items-center justify-between border-t p-2 gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs"
                    onClick={() => {
                      const prevMonth =
                        period.month === 1 ? 12 : period.month - 1;
                      const prevYear =
                        period.month === 1 ? period.year - 1 : period.year;
                      onPeriodChange({
                        year: prevYear,
                        month: prevMonth,
                        day: undefined,
                      });
                    }}
                  >
                    Prev month
                  </Button>

                  {period.day ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs"
                      onClick={handleClearDay}
                    >
                      View whole month
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs"
                      disabled={isCurrentMonth}
                      onClick={() => {
                        const nextMonth =
                          period.month === 12 ? 1 : period.month + 1;
                        const nextYear =
                          period.month === 12 ? period.year + 1 : period.year;
                        onPeriodChange({
                          year: nextYear,
                          month: nextMonth,
                          day: undefined,
                        });
                      }}
                    >
                      Next month
                    </Button>
                  )}
                </div>
              </PopoverContent>
            </Popover>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-6 py-4 min-w-0">
            <div className="relative h-[220px] w-full min-w-0">
              <ChartContainer config={{}} className="h-full w-full min-w-0">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={68}
                    outerRadius={95}
                    stroke="#fff"
                    strokeWidth={2}
                    paddingAngle={
                      pieData.filter((d) => d.value > 0).length > 1 ? 2 : 0
                    }
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-gray-900">
                  {totalUsers}
                </span>
                <span className="text-xs text-gray-500 mt-1">new users</span>
              </div>
            </div>

            <div className="flex flex-col divide-y divide-gray-100 min-w-0">
              {pieData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-medium text-gray-800">
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="text-neutral-400 font-medium">
                      {item.value}
                    </span>
                    <span className="font-semibold text-gray-900 min-w-[42px] text-right">
                      {item.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
