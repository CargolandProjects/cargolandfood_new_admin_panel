"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { LayoutGrid, X, Loader2, MapPin, PanelLeft } from "lucide-react";
import { logoutAdmin } from "@/lib/api/auth";

type NavItem = {
  name: string;
  href: string;
  icon: string | React.ComponentType<{ className?: string }>;
};

const sidebarData: NavItem[] = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutGrid },
  {
    name: "Zone Management",
    href: "/zone-management",
    icon: MapPin,
  },
  {
    name: "Order Management",
    href: "/order-management",
    icon: "/images/icons/receipt.svg",
  },
  {
    name: "Vendor Management",
    href: "/vendor-management",
    icon: "/images/icons/restaurant-2-line.svg",
  },
  {
    name: "Dispatcher Management",
    href: "/dispatcher-management",
    icon: "/images/icons/rider.svg",
  },
  {
    name: "Users Management",
    href: "/users-management",
    icon: "/images/icons/users.svg",
  },
  {
    name: "Transaction Management",
    href: "/transaction-management",
    icon: "/images/icons/transactions.svg",
  },
  {
    name: "Promotion Management",
    href: "/promotion-management",
    icon: "/images/icons/ticket.svg",
  },
  {
    name: "Push Notifications",
    href: "/push-notifications",
    icon: "/images/icons/bell.svg",
  },
];

export default function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logoutAdmin();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      router.push("/auth/admin");
    }
  };

  return (
    <>
      {isLoggingOut && (
        <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-[1px] flex items-center justify-center">
          <div className="inline-flex items-center gap-2 rounded-xl bg-white/95 px-4 py-3 text-sm font-medium text-[#00302E] shadow-lg">
            <Loader2 className="h-4 w-4 animate-spin text-[#F16622]" />
            Logging out...
          </div>
        </div>
      )}

      <aside
        className="w-72 bg-[#F8F9FA] border-r border-gray-200 flex flex-col h-full overflow-y-auto font-satoshi"
        aria-busy={isLoggingOut}
      >
        {/* Header */}
        <div className="p-5 bg-[#F8F9FA] flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF2EB]">
              <Image
                src="/images/icons/logo.png"
                alt="Logo"
                width={26}
                height={26}
                className="object-contain"
              />
            </div>
            <span className="text-[#F16622] font-bold text-[17px] tracking-tight">
              Cargoland Food
            </span>
          </div>

          {onClose ? (
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          ) : (
            <PanelLeft className="w-5 h-5 text-gray-500 cursor-pointer hidden lg:block" />
          )}
        </div>

        {/* Main nav */}
        <nav className="flex-1 px-4 py-2 space-y-2">
          {sidebarData.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3.5 px-2.5 py-2.5 rounded-2xl cursor-pointer transition-all ${
                  isActive
                    ? "bg-white text-gray-900 font-medium shadow-[0_4px_14px_rgba(0,0,0,0.05)]"
                    : "text-gray-600 font-normal hover:bg-white/60"
                }`}
              >
                <div className="flex items-center justify-center w-5 h-5 shrink-0">
                  {typeof Icon === "string" ? (
                    <img
                      src={Icon}
                      alt=""
                      width={20}
                      height={20}
                      className="shrink-0"
                    />
                  ) : (
                    <Icon className="w-5 h-5 shrink-0 text-[#F16622]" />
                  )}
                </div>
                <span className="text-[15px] leading-tight">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Log out */}
        <div className="px-4 pb-6 pt-4 mt-auto">
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl transition-all text-left ${
              isLoggingOut
                ? "text-gray-500 bg-gray-100 cursor-not-allowed"
                : "text-gray-600 hover:bg-white/60"
            }`}
          >
            <div className="flex items-center justify-center w-5 h-5 shrink-0">
              <img
                src="/images/icons/Power.png"
                alt=""
                width={20}
                height={20}
                className="shrink-0"
              />
            </div>
            <span className="text-[15px] leading-tight">
              {isLoggingOut ? "Logging out..." : "Log Out"}
            </span>
            {isLoggingOut && (
              <Loader2 className="w-4 h-4 animate-spin text-[#F16622] ml-auto" />
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
