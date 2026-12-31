"use client";

import {
  Search,
  Bell,
  ShoppingCart,
  ChevronDown,
  Menu,
  LogOut,
} from "lucide-react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { getUserFromCookie, logoutAdmin } from "@/lib/api/auth";
import type { User } from "@/lib/api/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const displayName =
    user?.name ||
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?.email?.split("@")[0] ||
    "User";

  useEffect(() => {
    let cancelled = false;

    const fetchUser = async () => {
      try {
        const profile = await getUserFromCookie();
        if (!cancelled) setUser(profile);
      } catch (error) {
        console.error("Failed to fetch user profile:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchUser();

    const onAuthUpdated = () => {
      fetchUser();
    };
    window.addEventListener("auth:updated", onAuthUpdated);

    return () => {
      cancelled = true;
      window.removeEventListener("auth:updated", onAuthUpdated);
    };
  }, []);

  const handleLogout = useCallback(async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logoutAdmin();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      router.push("/auth/admin");
    }
  }, [isLoggingOut, router]);

  const { title, subtitle } = getPageInfo(pathname);

  return (
    <header className="h-[72px] bg-white border-b border-gray-100 px-4 lg:px-8 flex items-center justify-between flex-shrink-0 font-satoshi">
      {/* Hamburger — mobile only */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors mr-2 flex-shrink-0"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5 text-[#00302E]" />
      </button>

      {/* LEFT: title */}
      <div className="flex-shrink-0 min-w-0 flex-1 overflow-auto w-full ">
        <h1 className="text-[#00302E] text-xl font-bold truncate">{title}</h1>
        {subtitle && (
          <p className="text-sm text-gray-500 mt-0.5 font-bold truncate">
            {subtitle}
          </p>
        )}
      </div>

      {/* MIDDLE: search (hidden on mobile) */}
      <div className="hidden md:flex flex-1 max-w-[620px] px-12">
        <div className="relative w-full group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#F16622] transition-colors" />
          <input
            type="text"
            placeholder="Search"
            className="w-full h-[48px] pl-12 pr-4 bg-[#F7FAFC] border border-gray-100 rounded-xl text-sm text-[#282828] placeholder:text-[#282828] placeholder:text-sm focus:outline-none focus:ring-2 focus:ring-[#F16622]/20 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* RIGHT: actions + profile */}
      <div className="flex items-center gap-4 flex-shrink-0">
        {/* <div className="hidden md:flex items-center gap-3">
          <button
            className="w-10 h-10 flex items-center justify-center bg-[#E6EDED] rounded-full hover:bg-[#D8E4E4] transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5 text-[#00302E]" />
          </button>
          <button
            className="w-10 h-10 flex items-center justify-center bg-[#E6EDED] rounded-full hover:bg-[#D8E4E4] transition-colors"
            aria-label="Cart"
          >
            <ShoppingCart className="w-5 h-5 text-[#00302E]" />
          </button>
        </div> */}

        <DropdownMenu>
          <DropdownMenuTrigger>
            <button className="flex items-center gap-3 pl-4 md:pl-6 border-l border-gray-100 cursor-pointer hover:opacity-80 transition-opacity text-left">
              <div className="relative w-9 h-9 shrink-0">
                <Image
                  src="/images/icons/logo.png"
                  alt="User"
                  fill
                  sizes="36px"
                  className="rounded-full bg-[#FFF2ED] p-1 object-contain"
                />
              </div>
              <div className="hidden md:flex flex-col leading-tight min-w-0">
                <span className="text-sm font-bold text-[#00302E] truncate max-w-[160px]">
                  {loading ? "Loading..." : displayName}
                </span>
                <span className="text-[11px] text-gray-500 font-medium truncate max-w-[160px]">
                  {loading ? "..." : user?.email || "email@example.com"}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-2 py-1.5">
              <p className="text-sm font-medium truncate">{displayName}</p>
              <p className="text-xs text-gray-500 truncate">
                {user?.email || ""}
              </p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="text-red-600 focus:text-red-600 cursor-pointer"
            >
              <LogOut className="mr-2 h-4 w-4" />
              {isLoggingOut ? "Logging out..." : "Log out"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

const ROUTE_TITLES: Record<string, string> = {
  dashboard: "Welcome Back",
  "zone-management": "Zone Management",
  "order-management": "Order Management",
  "vendor-management": "Vendor Management",
  "dispatcher-management": "Dispatcher Management",
  "users-management": "Users Management",
  "transaction-management": "Transaction Management",
  "promotion-management": "Promotion Management",
  "push-notifications": "Push Notifications",
};

function capitalizeSegment(segment: string) {
  return segment
    .replace(/[-_]/g, " ")
    .split(" ")
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(" ");
}

function getPageInfo(pathname: string): { title: string; subtitle: string } {
  if (pathname === "/dashboard") {
    return {
      title: "Welcome Back",
      subtitle: "Here's what's happening today",
    };
  }

  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return { title: "Dashboard", subtitle: "" };

  const [root, ...rest] = segments;
  const title = ROUTE_TITLES[root] ?? capitalizeSegment(root);
  const subtitle = rest.map(capitalizeSegment).join(" › ");

  return { title, subtitle };
}
