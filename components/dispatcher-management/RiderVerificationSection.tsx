"use client";

import { AlertTriangle, BadgeCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import DocumentPreview from "@/components/DocumentPreview";
import type { Rider } from "@/lib/services/rider.service";

interface Props {
  rider?: Rider;
  isLoading?: boolean;
}

function Field({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="space-y-0.5">
      <p className="text-[11px] font-medium text-gray-500">{label}</p>
      <p className="text-sm font-medium text-gray-800 break-words">
        {value || <span className="text-gray-400">—</span>}
      </p>
    </div>
  );
}

export default function RiderVerificationSection({ rider, isLoading }: Props) {
  if (isLoading) {
    return (
      <div className="mt-4 rounded-[12px] border-2 border-gray-100 bg-white p-4">
        <Skeleton className="h-5 w-56 mb-4" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
          <Skeleton className="h-40 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-1">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-4 w-32" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!rider) return null;

  const hasIdImage = Boolean(rider.identificationImg);

  return (
    <div className="mt-4 rounded-[12px] border-2 border-gray-100 bg-white p-4">
      <div className="mb-4 flex items-center gap-2">
        <BadgeCheck className="h-4 w-4 text-[#F16622]" />
        <h3 className="text-sm font-bold text-gray-900">
          Verification &amp; Documents
        </h3>
      </div>

      {/* Previous rejection / suspension context */}
      {rider.rejectionReason && (
        <div className="mb-4 flex gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <div>
            <p className="text-xs font-semibold text-red-800">
              Previous rejection
            </p>
            <p className="mt-0.5 text-xs text-red-700">
              {rider.rejectionReason}
            </p>
          </div>
        </div>
      )}

      {rider.suspensionReason && (
        <div className="mb-4 flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="text-xs font-semibold text-amber-800">Suspended</p>
            <p className="mt-0.5 text-xs text-amber-700">
              {rider.suspensionReason}
            </p>
          </div>
        </div>
      )}

      {/* Documents */}
      <div className="mb-4">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
          Documents
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <DocumentPreview
            label={`Identification (${rider.identification || "ID"})`}
            url={rider.identificationImg}
            completed={hasIdImage}
          />
        </div>
      </div>

      {/* Rider Information */}
      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
          Rider Information
        </p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          <Field label="Identification Type" value={rider.identification} />
          <Field
            label="Identification Number"
            value={rider.identificationNumber}
          />
          <Field label="Gender" value={rider.gender} />
          <Field label="Vehicle Type" value={rider.vehicleType} />
          <Field label="Rider Type" value={rider.riderType} />
          <Field label="Guarantor Name" value={rider.guarantorName} />
          <Field label="Guarantor Phone" value={rider.guarantorNumber} />
          <Field label="Zone" value={rider.zoneName || rider.zoneId} />
        </div>
      </div>
    </div>
  );
}
