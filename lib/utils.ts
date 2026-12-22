import { OrderStatus } from "./services/order.service";

export { cn } from "cn";

export const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export const formatNumber = (value: string) => {
  if (!value) return "";
  const number = value.replace(/\D/g, ""); // remove non-digits
  return new Intl.NumberFormat("en-US").format(Number(number));
};

// 1. Define a safe list of Tailwind colors (must be full strings so Tailwind doesn't purge them)
const VENDOR_COLORS = [
  "bg-pink-100 text-pink-700",
  "bg-blue-100 text-blue-700",
  "bg-orange-100 text-orange-700",
  "bg-green-100 text-green-700",
  "bg-purple-100 text-purple-700",
  "bg-yellow-100 text-yellow-700",
  "bg-teal-100 text-teal-700",
  "bg-indigo-100 text-indigo-700",
];

// 2. Create a hashing function
export function getVendorColor(vendorName: string) {
  let hash = 0;
  for (let i = 0; i < vendorName.length; i++) {
    // Simple string hash
    hash = vendorName.charCodeAt(i) + ((hash << 5) - hash);
  }

  // Use modulo to get a consistent index from the array
  const index = Math.abs(hash) % VENDOR_COLORS.length;
  return VENDOR_COLORS[index];
}

export const statusStyles: Partial<
  Record<OrderStatus, { bgcolor: string; containerStyles: string }>
> = {
  NEW: {
    bgcolor: "bg-orange-500",
    containerStyles: "border-orange-500 bg-orange-500/5 text-orange-500",
  },

  RIDER_ACCEPTED: {
    bgcolor: "bg-purple-500",
    containerStyles: "border-purple-500 bg-purple-500/5 text-purple-500",
  },

  ACCEPTED: {
    bgcolor: "bg-teal-500",
    containerStyles: "border-teal-500 bg-teal-500/5 text-teal-500",
  },

  PICKUP: {
    bgcolor: "bg-blue-500",
    containerStyles: "border-blue-500 bg-blue-500/5 text-blue-500",
  },

  RIDER_OUTSIDE: {
    bgcolor: "bg-indigo-500",
    containerStyles: "border-indigo-500 bg-indigo-500/5 text-indigo-500",
  },

  ASSIGN_TO_RIDER: {
    bgcolor: "bg-cyan-500",
    containerStyles: "border-cyan-500 bg-cyan-500/5 text-cyan-500",
  },

  PICKUP_ORDER: {
    bgcolor: "bg-slate-500",
    containerStyles: "border-slate-500 bg-slate-500/5 text-slate-500",
  },

  READY: {
    bgcolor: "bg-lime-500",
    containerStyles: "border-lime-500 bg-lime-500/5 text-lime-600",
  },

  PREPARING: {
    bgcolor: "bg-fuchsia-500",
    containerStyles: "border-fuchsia-500 bg-fuchsia-500/5 text-fuchsia-600",
  },

  DELIVERED: {
    bgcolor: "bg-green-500",
    containerStyles: "border-green-500 bg-green-500/5 text-green-500",
  },

  CANCELLED: {
    bgcolor: "bg-red-500",
    containerStyles: "border-red-500 bg-red-500/5 text-red-500",
  },
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: "New",
  ACCEPTED: "Accepted",
  PREPARING: "Preparing",
  READY: "Ready",
  ASSIGN_TO_RIDER: "Assign to rider",
  RIDER_ACCEPTED: "Rider accepted",
  PICKUP_ORDER: "Pickup order",
  RIDER_OUTSIDE: "Rider outside",
  PICKUP: "Pickup",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};
