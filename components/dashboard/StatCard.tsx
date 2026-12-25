import { ArrowUpRight } from "lucide-react";
import LoadingSpinner from "@/components/dashboard/LoadingSpinner";

interface StatCardProps {
  title: string;
  value: string;
  subtext?: React.ReactNode | string;
  trend?: string;
  trendIcon?: React.ReactNode; // defaults to ArrowUpRight; pass null to hide
  color?: string;
  footerLabel?: string;
  footerColor?: string;
  loading?: boolean;
}

export default function StatCard({
  title,
  value,
  subtext,
  trend,
  trendIcon = <ArrowUpRight className="w-4 h-4" />,
  color,
  footerLabel,
  footerColor = "text-[#666666]",
  loading = false,
}: StatCardProps) {
  return (
    <div className="bg-[#F7F7F7] rounded-[24px] border border-gray-100 overflow-hidden shadow-sm flex flex-col">
      <div className="bg-white p-6 rounded-b-[24px]">
        <h4 className="text-[16px] text-[#6E6E6E] font-medium leading-tight">
          {title}
        </h4>
        <div className="flex items-baseline gap-2 mt-4 mb-2 min-h-[40px]">
          {loading ? (
            <LoadingSpinner size="md" />
          ) : (
            <>
              <span className="text-[32px] font-bold text-[#1A1A1A] leading-none">
                {value}
              </span>
              {typeof subtext === "string" ? (
                <span className="text-[14px] text-[#666666]">{subtext}</span>
              ) : (
                subtext
              )}
            </>
          )}
        </div>
      </div>

      {/* FOOTER SECTION */}
      <div className="px-6 py-4 flex justify-between items-center mt-auto">
        {footerLabel && (
          <span className={`text-[14px] ${footerColor} font-medium`}>
            {footerLabel}
          </span>
        )}
        {trend && (
          <div
            className={`flex items-center gap-1 text-[14px] font-bold ${color}`}
          >
            {trendIcon}
            <span>{trend}</span>
          </div>
        )}
      </div>
    </div>
  );
}
