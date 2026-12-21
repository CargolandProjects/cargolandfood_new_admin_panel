"use client";

import TransactionAnalytics from "@/components/transaction management/analytics/TransactionAnalytics";
import TransactionManagment from "@/components/transaction management/TransactionManagment";
import VendorDiscounts from "@/components/transaction management/VendorDiscounts";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import UserAcquisitionAds from "@/components/users management/ads/userAcquisitionAds";
import AllUsers from "@/components/users management/all-users/AllUsers";
import UserAcquisition from "@/components/users management/UserAcquisition";
import { Calendar as CalendarIcon } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

const tabs = [
  { id: "user-acquisition", label: "User acquisition" },
  { id: "ads", label: "Ads" },
  { id: "all-users", label: "All users" },
] as const;

type Tab = (typeof tabs)[number];

export interface AnalyticsPeriod {
  year: number;
  month: number; // 1 - 12
  day?: number; // undefined = whole month
}

export default function UsersManagementPage() {
  const now = new Date();

  const [activeView, setActiveView] = useState<Tab["id"]>("user-acquisition");
  const [calendarOpen, setCalendarOpen] = useState(false);

  const [analyticsPeriod, setAnalyticsPeriod] = useState<AnalyticsPeriod>({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: undefined,
  });

  const isCurrentMonth =
    analyticsPeriod.year === now.getFullYear() &&
    analyticsPeriod.month === now.getMonth() + 1;

  const handleCalendarSelect = (date: Date | undefined) => {
    if (!date) return;

    const today = new Date();
    if (date > today) return;

    setAnalyticsPeriod({
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
    });
    setCalendarOpen(false);
  };

  const handlePrevMonth = () => {
    const prevMonth =
      analyticsPeriod.month === 1 ? 12 : analyticsPeriod.month - 1;
    const prevYear =
      analyticsPeriod.month === 1
        ? analyticsPeriod.year - 1
        : analyticsPeriod.year;
    setAnalyticsPeriod({
      year: prevYear,
      month: prevMonth,
      day: undefined,
    });
  };

  const handleNextMonth = () => {
    if (isCurrentMonth) return;
    const nextMonth =
      analyticsPeriod.month === 12 ? 1 : analyticsPeriod.month + 1;
    const nextYear =
      analyticsPeriod.month === 12
        ? analyticsPeriod.year + 1
        : analyticsPeriod.year;
    setAnalyticsPeriod({
      year: nextYear,
      month: nextMonth,
      day: undefined,
    });
  };

  const handleViewWholeMonth = () => {
    setAnalyticsPeriod((prev) => ({ ...prev, day: undefined }));
    setCalendarOpen(false);
  };

  return (
    <div>
      <div className="flex max-sm:flex-col w-full border-b border-gray-200 justify-between md:items-center overflow-auto">
        {/* tabs */}
        <div
          role="tablist"
          aria-label="Page sections"
          className="flex gap-1.5 min-w-[324px] hide-scrollbar"
        >
          {tabs.map((tab) => {
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveView(tab.id)}
                className={`relative p-2.5 h-auto transition-colors ${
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

        {/* View Calendar only visible on Analytics tabs */}
        {activeView !== "all-users" && (
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger className="max-sm:mt-4 max-sm:w-full">
              <Button
                variant="outline"
                className="h-auto gap-1.5 p-2 max-sm:w-full text-xs font-medium border-gray-200"
              >
                <CalendarIcon className="size-4" />
                View Calendar
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={
                  analyticsPeriod.day
                    ? new Date(
                        analyticsPeriod.year,
                        analyticsPeriod.month - 1,
                        analyticsPeriod.day,
                      )
                    : undefined
                }
                onSelect={handleCalendarSelect}
                disabled={{ after: new Date() }}
                defaultMonth={
                  new Date(analyticsPeriod.year, analyticsPeriod.month - 1, 1)
                }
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

                {analyticsPeriod.day ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs"
                    onClick={handleViewWholeMonth}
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
        )}
      </div>

      {activeView === "user-acquisition" && (
        <UserAcquisition
          period={analyticsPeriod}
          onPeriodChange={setAnalyticsPeriod}
        />
      )}

      {activeView === "ads" && (
        <UserAcquisitionAds
          period={analyticsPeriod}
          onPeriodChange={setAnalyticsPeriod}
        />
      )}

      {activeView === "all-users" && <AllUsers />}
    </div>
  );
}
