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

export const statusStyles: Partial<
  Record<string, { bgcolor: string; containerStyles: string }>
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
    bgcolor: "bg-secondary",
    containerStyles: "border-secondary bg-secondary/5 text-secondary",
  },

  // ASSIGN_TO_RIDER: {
  //   bgcolor: "bg-cyan-500",
  //   containerStyles: "border-cyan-500 bg-cyan-500/5 text-cyan-500",
  // },

  // PICKUP: {
  //   bgcolor: "bg-slate-500",
  //   containerStyles: "border-slate-500 bg-slate-500/5 text-slate-500",
  // },

  // READY: {
  //   bgcolor: "bg-cargo-success",
  //   containerStyles:
  //     "border-cargo-success bg-cargo-success/5 text-cargo-success",
  // },

  DELIVERED: {
    bgcolor: "bg-green-500",
    containerStyles: "border-green-500 bg-green-500/5 text-green-500",
  },

  CANCELED: {
    bgcolor: "bg-red-500",
    containerStyles: "border-primary bg-red-500/5 text-red-500",
  },
};
