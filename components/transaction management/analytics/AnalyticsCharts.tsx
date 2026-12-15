// components/transaction management/AnalyticsCharts.tsx
"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  IncentiveSpendChartData,
  OrderValueChartData,
} from "@/lib/services/transaction.service";

const formatChartDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const formatYAxis = (value: number) => {
  if (value === 0) return "₦0";
  if (value >= 1000) return `₦${Math.round(value / 1000)}K`;
  return `₦${value}`;
};

// 1. Order Value Chart Config
const orderValueConfig = {
  discounts: {
    label: "Discounts",
    color: "#FF6900",
  },
  paidByCustomers: {
    label: "Paid by customers",
    color: "#FFD4B8",
  },
} satisfies ChartConfig;

export function OrderValueChart({ data }: { data: OrderValueChartData[] }) {
  return (
    <ChartContainer config={orderValueConfig} className="h-[260px] w-full">
      <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid
          vertical={false}
          strokeDasharray="3 3"
          stroke="#F3F4F6"
        />
        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={formatChartDate}
          tick={{ fontSize: 11, fill: "#6B7280" }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickFormatter={formatYAxis}
          tick={{ fontSize: 11, fill: "#6B7280" }}
          width={45}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar
          dataKey="paidByCustomers"
          stackId="a"
          fill="var(--color-paidByCustomers)"
          radius={[0, 0, 4, 4]}
          maxBarSize={28}
        />
        <Bar
          dataKey="discounts"
          stackId="a"
          fill="var(--color-discounts)"
          radius={[4, 4, 0, 0]}
          maxBarSize={28}
        />
      </BarChart>
    </ChartContainer>
  );
}

// 2. Incentive Spend Chart Config
const incentiveSpendConfig = {
  discounts: {
    label: "Discounts",
    color: "#FF6900",
  },
  freeDelivery: {
    label: "Free delivery",
    color: "#FFD4B8",
  },
} satisfies ChartConfig;

export function IncentiveSpendChart({
  data,
}: {
  data: IncentiveSpendChartData[];
}) {
  return (
    <ChartContainer config={incentiveSpendConfig} className="h-[260px] w-full">
      <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid
          vertical={false}
          strokeDasharray="3 3"
          stroke="#F3F4F6"
        />
        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={formatChartDate}
          tick={{ fontSize: 11, fill: "#6B7280" }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickFormatter={formatYAxis}
          tick={{ fontSize: 11, fill: "#6B7280" }}
          width={45}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar
          dataKey="freeDelivery"
          stackId="a"
          fill="var(--color-freeDelivery)"
          radius={[0, 0, 4, 4]}
          maxBarSize={28}
        />
        <Bar
          dataKey="discounts"
          stackId="a"
          fill="var(--color-discounts)"
          radius={[4, 4, 0, 0]}
          maxBarSize={28}
        />
      </BarChart>
    </ChartContainer>
  );
}
