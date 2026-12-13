"use client";

import TransactionAnalytics from "@/components/transaction management/TransactionAnalytics";
import TransactionManagment from "@/components/transaction management/TransactionManagment";
import VendorDiscounts from "@/components/transaction management/VendorDiscounts";
import { motion } from "motion/react";
import { useState } from "react";

const tabs = [
  { id: "analytics", label: "Analytics" },
  { id: "transaction-management", label: "Transaction Management" },
  { id: "vendor-discounts", label: "Vendor Discounts" },
] as const;

type Tab = (typeof tabs)[number];

export default function TransactionManagementPage() {
  const [activeView, setActiveView] = useState<Tab["id"]>(
    "transaction-management",
  );

  return (
    <div>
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

      {activeView === "transaction-management" && <TransactionManagment />}

      {activeView === "vendor-discounts" && <VendorDiscounts />}

      {activeView === "analytics" && <TransactionAnalytics />}
    </div>
  );
}
