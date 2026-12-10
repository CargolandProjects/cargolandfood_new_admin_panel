"use client";

import { useState } from "react";
import { CheckCircle2, Copy, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Coupon } from "@/lib/services/coupon.service";
import { formatDate3, formatISOTimeStr } from "@/lib/utils/formatTime";

interface CouponSuccessModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  coupon: Coupon | null;
}

export default function CouponSuccessModal({
  open,
  onOpenChange,
  coupon,
}: CouponSuccessModalProps) {
  const [copied, setCopied] = useState(false);

  if (!coupon) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(coupon.couponCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] overflow-y-auto! min-h-[300px] max-h-[calc(100vh-4rem)] hide-scrollbar">
        <DialogHeader className="flex flex-col items-center text-center gap-2 pt-4">
          <div className="flex size-12 items-center justify-center rounded-full bg-green-100 mb-2">
            <CheckCircle2 className="size-6 text-green-600" />
          </div>
          <DialogTitle className="text-xl font-bold">
            Coupon Created!
          </DialogTitle>
          <DialogDescription>
            Your new coupon is ready to be shared with your customers.
          </DialogDescription>
        </DialogHeader>

        {/* Coupon Code Highlight */}
        <div className="mt-4 flex flex-col items-center">
          <p className="text-sm font-medium text-gray-500 mb-2">Coupon Code</p>
          <div className="flex w-full items-center justify-between rounded-lg border-2 border-dashed border-primary/30 bg-primary/5 p-4">
            <span className="text-2xl font-bold tracking-wider text-primary">
              {coupon.couponCode}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="h-8 gap-2"
            >
              {copied ? (
                <>
                  <Check className="size-4 text-green-600" />
                  <span className="text-green-600">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="size-4" />
                  <span>Copy</span>
                </>
              )}
            </Button>
          </div>
        </div>

        <Separator className="my-4" />

        {/* Coupon Details Grid */}
        <div className="grid grid-cols-2 gap-y-4 text-sm">
          <div>
            <p className="text-gray-500 mb-1">Type</p>
            <p className="font-medium">{coupon.coupon}</p>
          </div>
          <div>
            <p className="text-gray-500 mb-1">Value</p>
            <p className="font-medium">
              {coupon.coupon === "Discount"
                ? `${coupon.discountPercent}% Off`
                : "Free Delivery"}
            </p>
          </div>
          <div>
            <p className="text-gray-500 mb-1">Social Media</p>
            <p className="font-medium">{coupon.socialMedia}</p>
          </div>
          {/* <div>
            <p className="text-gray-500 mb-1">Status</p>
            <span className="inline-flex items-center rounded-[4px] bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
              Active
            </span>
          </div> */}

          {/* Validity spans both columns */}
          <div className="col-span-2 mt-2 rounded-md bg-gray-50 p-3">
            <p className="text-gray-500 mb-1">Valid Period</p>
            <p className="font-medium text-gray-900">
              {formatDate3(coupon.startDate)} at{" "}
              {formatISOTimeStr(coupon.startTime)}
              <span className="text-gray-400 mx-2">→</span>
              {formatDate3(coupon.endDate)} at{" "}
              {formatISOTimeStr(coupon.endTime)}
            </p>
          </div>
        </div>

        <DialogFooter className="mt-6">
          <Button
            className="w-full rounded-md h-auto py-2"
            onClick={() => onOpenChange(false)}
          >
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
