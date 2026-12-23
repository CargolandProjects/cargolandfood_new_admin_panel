"use client";

import { Button } from "@/components/ui/button";
import MenuTabs from "@/components/vendor/menu/MenuTabs";
import ActiveRequests from "@/components/vendor/requests/ActiveRequests";
import DeclinedRequests from "@/components/vendor/requests/DeclinedRequests";
import PendingRequests from "@/components/vendor/requests/PendingRequests";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

const tabs = [
  { id: "pending-requests", name: "Pending Request" },
  { id: "approved-requests", name: "Approved Request" },
  { id: "declined-requests", name: "Declined Request" },
];

type Tabs = "pending-requests" | "approved-requests" | "declined-requests";

export default function VendorRequestsPage() {
  const [activeTab, setActiveTab] = useState<Tabs>("pending-requests");
  const [currentPage, setCurrentPage] = useState(1);
  const router = useRouter();

  return (
    <div className="">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="h-auto gap-1 rounded-md border-gray-200 p-2 text-xs text-neutral-500"
          >
            <ArrowLeft className="size-4" />
            Back
          </Button>
          <h1 className="text-base font-bold">All Requests</h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6">
        <MenuTabs
          tabs={tabs}
          activeTab={activeTab}
          onChange={(id) => {
            setActiveTab(id as Tabs);
            setCurrentPage(1);
          }}
        />
      </div>

      <div className="mt-6">
        {activeTab === "pending-requests" && (
          <PendingRequests
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        )}
        
        {activeTab === "approved-requests" && (
          <ActiveRequests
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        )}
        
        {activeTab === "declined-requests" && (
          <DeclinedRequests
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        )}
      </div>
    </div>
  );
}
