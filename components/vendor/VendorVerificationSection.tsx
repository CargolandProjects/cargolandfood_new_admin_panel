"use client";

import { AlertTriangle, BadgeCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import DocumentPreview from "@/components/DocumentPreview";
import type { Vendor } from "@/lib/services/vendor.service";

interface Props {
  vendor?: Vendor;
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

export default function VendorVerificationSection({
  vendor,
  isLoading,
}: Props) {
  if (isLoading) {
    return (
      <div className="mt-4 rounded-[12px] border-2 border-gray-100 bg-white p-4">
        <Skeleton className="h-5 w-56 mb-4" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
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

  if (!vendor) return null;

  const personalIdIsUrl = Boolean(vendor.personalId?.startsWith("http"));

  return (
    <div className="mt-4 rounded-[12px] border-2 border-gray-100 bg-white p-4">
      <div className="mb-4 flex items-center gap-2">
        <BadgeCheck className="h-4 w-4 text-[#F16622]" />
        <h3 className="text-sm font-bold text-gray-900">
          Verification &amp; Documents
        </h3>
      </div>

      {/* Previous rejection / suspension context */}
      {vendor.rejectionReason && (
        <div className="mb-4 flex gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <div>
            <p className="text-xs font-semibold text-red-800">
              Previous rejection
            </p>
            <p className="mt-0.5 text-xs text-red-700">
              {vendor.rejectionReason}
            </p>
          </div>
        </div>
      )}

      {vendor.suspensionReason && (
        <div className="mb-4 flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="text-xs font-semibold text-amber-800">Suspended</p>
            <p className="mt-0.5 text-xs text-amber-700">
              {vendor.suspensionReason}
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
            label="Business Document"
            url={vendor.fileUrl}
            completed={vendor.isBusinessDocumentCompleted}
          />
          {personalIdIsUrl && (
            <DocumentPreview
              label="Personal ID"
              url={vendor.personalId}
              completed={vendor.isPersonalIdCompleted}
            />
          )}
        </div>
      </div>

      {/* Business Information */}
      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
          Business Information
        </p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          <Field label="Business Type" value={vendor.businessType} />
          <Field label="Vendor Type" value={vendor.vendorType} />
          <Field label="Business Category" value={vendor.businessCategory} />
          <Field label="Cuisine Type" value={vendor.cuisineType} />
          <Field
            label="Company Reg. Number"
            value={vendor.companyRegistrationNumber}
          />
          <Field label="Tax ID" value={vendor.taxId} />
          <Field label="Social Account" value={vendor.socialAccount} />
          <Field label="Verified" value={vendor.verified ? "Yes" : "No"} />
          {!personalIdIsUrl && vendor.personalId && (
            <Field label="Personal ID" value={vendor.personalId} />
          )}
        </div>
      </div>
    </div>
  );
}
