"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChevronDown } from "lucide-react";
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
import { UserAcquisitionAdsTrend } from "@/lib/services/users.service";
import type { AnalyticsPeriod } from "@/app/(dashboard)/users-management/page";

const COLORS = {
  orange: "#F05A00",
  peach: "#FBC5A5",
};

const formatShortDate = (dateStr: string) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const chartConfig = {
  visitsAssociatedWithNewVisitors: {
    label: "Visits",
    color: COLORS.orange,
  },
  uniqueVisitors: {
    label: "Unique visitors",
    color: COLORS.peach,
  },
} satisfies ChartConfig;

interface Props {
  trendData: UserAcquisitionAdsTrend[];
  period: AnalyticsPeriod;
  onPeriodChange: (period: AnalyticsPeriod) => void;
}

export default function UserAcquisitionAdsCharts({
  trendData,
  period,
  onPeriodChange,
}: Props) {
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

  const handlePrevMonth = () => {
    onPeriodChange({
      year: period.month === 1 ? period.year - 1 : period.year,
      month: period.month === 1 ? 12 : period.month - 1,
      day: undefined,
    });
  };

  const handleNextMonth = () => {
    if (isCurrentMonth) return;
    onPeriodChange({
      year: period.month === 12 ? period.year + 1 : period.year,
      month: period.month === 12 ? 1 : period.month + 1,
      day: undefined,
    });
  };

  return (
    <div className="border rounded-[16px] p-5 bg-white mt-6 min-w-0">
      {/* Header with title + established period selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 mb-4">
        <h3 className="text-base font-semibold text-gray-900">
          Ad traffic trend
        </h3>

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
                onClick={handlePrevMonth}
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
                  onClick={handleNextMonth}
                >
                  Next month
                </Button>
              )}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-gray-600 mb-4">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#F05A00]" />
          Visits
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FBC5A5]" />
          Unique visitors
        </span>
      </div>

      {/* Grouped bar chart */}
      <ChartContainer config={chartConfig} className="h-[280px] w-full min-w-0">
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
            width={36}
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar
            dataKey="visitsAssociatedWithNewVisitors"
            fill={COLORS.orange}
            radius={[4, 4, 0, 0]}
            maxBarSize={20}
          />
          <Bar
            dataKey="uniqueVisitors"
            fill={COLORS.peach}
            radius={[4, 4, 0, 0]}
            maxBarSize={20}
          />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
