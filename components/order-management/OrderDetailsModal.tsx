"use client";

import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { menuImg } from "@/assets/images";
import { Order } from "@/lib/services/order.service";
import { getVendorColor, ORDER_STATUS_LABELS, statusStyles } from "@/lib/utils";
import { formatDate3, formatTime3 } from "@/lib/utils/formatTime";
import CopyButton from "@/components/CopyButton";

interface OrderDetailsModalProps {
  order: Order | null;
  open: boolean;
  onOpenChange: (id: string) => void;
}

const formatAddress = (snapshot: unknown) => {
  if (!snapshot || typeof snapshot !== "object") return "—";
  const addr = snapshot as Record<string, string | null | undefined>;
  const parts = [
    addr.addressLine1,
    addr.addressLine2,
    addr.city,
    addr.state,
    addr.country,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "—";
};

const formatTimestamp = (value: string | null | undefined) => {
  if (!value) return "—";
  return `${formatDate3(value)} · ${formatTime3(value)}`;
};

export default function OrderDetailsModal({
  order,
  open,
  onOpenChange,
}: OrderDetailsModalProps) {
  if (!order) return null;

  const statusStyle = statusStyles[order.status] ?? statusStyles.NEW;
  const addr = order.addressSnapshot;

  const technicalDetails: {
    label: string;
    value: string | null | undefined;
  }[] = [
    { label: "Order ID", value: order.id },
    { label: "Order Number", value: order.orderNumber },
    { label: "User ID", value: order.userId },
    { label: "Vendor ID", value: order.vendorId },
    { label: "Rider ID", value: order.riderId },
    { label: "Cart ID", value: order.cartId },
    { label: "Checkout Session ID", value: order.checkoutSessionId },
    { label: "Payment Reference", value: order.paymentReference },
    { label: "Payment Status", value: order.paymentStatus },
    { label: "Delivery Type", value: order.deliveryType },
    {
      label: "Distance",
      value: order.distanceKm != null ? `${order.distanceKm} km` : null,
    },
    {
      label: "Assigned to Rider",
      value: order.isAssignedToRider ? "Yes" : "No",
    },
    ...(order.isCoupon || order.couponCode
      ? [{ label: "Coupon Code", value: order.couponCode }]
      : []),
  ];

  return (
    <Dialog open={open} onOpenChange={() => onOpenChange(order.id)}>
      <DialogContent className="grid-cols-1 w-[calc(100vw-1rem)] sm:w-full sm:max-w-[640px]! overflow-y-auto! min-h-[300px] max-h-[calc(100vh-3rem)] hide-scrollbar p-0">
        <DialogHeader className="px-6 pt-5 pb-4 border-b">
          <div className="flex items-start justify-between gap-4 pr-6">
            <div>
              <DialogTitle className="text-lg font-bold text-gray-900">
                Order {order.orderNumber}
              </DialogTitle>
              <p className="text-xs text-gray-500 mt-1">
                {formatTimestamp(order.createdAt)}
              </p>
            </div>

            <div className="flex flex-col items-end gap-1.5">
              <span
                className={`${statusStyle?.containerStyles} inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-xs font-medium`}
              >
                <span
                  className={`${statusStyle?.bgcolor} h-1.5 w-1.5 rounded-full`}
                />
                {ORDER_STATUS_LABELS[order.status] ?? order.status}
              </span>
              <span className="text-[11px] text-gray-500 capitalize">
                {order.paymentStatus?.toLowerCase() || "unpaid"}
              </span>
            </div>
          </div>
        </DialogHeader>

        <div className="min-w-0 px-6 py-4 space-y-5">
          {/* Customer & Vendor */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-lg border p-3.5">
              <p className="text-xs font-medium text-gray-500 mb-1.5">
                Customer
              </p>
              <p className="text-sm font-semibold text-gray-900">
                {order.userName}
              </p>
              <p className="text-xs text-gray-600 mt-0.5">
                {order.userContact}
              </p>
              <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                {formatAddress(order.addressSnapshot)}
              </p>
              {addr?.instructions && (
                <p className="text-xs text-gray-500 mt-1 italic">
                  Note: {addr.instructions}
                </p>
              )}
            </div>

            <div className="rounded-lg border p-3.5">
              <p className="text-xs font-medium text-gray-500 mb-1.5">Vendor</p>
              <span
                className={`${getVendorColor(order.vendorName)} inline-flex items-center px-1.5 py-0.5 text-xs font-medium rounded-[4px]`}
              >
                {order.vendorName}
              </span>
              <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                {[order.vendorAddress, order.vendorAddress2]
                  .filter(Boolean)
                  .join(", ") || "—"}
              </p>
              {order.vendorContact && (
                <p className="text-xs text-gray-500 mt-1">
                  {order.vendorContact}
                </p>
              )}
            </div>
          </div>

          {/* Delivery details */}
          <div className="rounded-lg border p-3.5">
            <p className="text-xs font-medium text-gray-500 mb-2">
              Delivery details
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <p className="text-gray-400">Type</p>
                <p className="font-medium text-gray-800 capitalize">
                  {order.deliveryType || "—"}
                </p>
              </div>
              <div>
                <p className="text-gray-400">Distance</p>
                <p className="font-medium text-gray-800">
                  {order.distanceKm != null ? `${order.distanceKm} km` : "—"}
                </p>
              </div>
              <div>
                <p className="text-gray-400">Rider assigned</p>
                <p className="font-medium text-gray-800">
                  {order.isAssignedToRider ? "Yes" : "No"}
                </p>
              </div>
              <div>
                <p className="text-gray-400">Est. time</p>
                <p className="font-medium text-gray-800">
                  {order.estimationTime || "—"}
                </p>
              </div>
            </div>

            {(order.noteToRider || order.noteToRestaurant) && (
              <div className="mt-3 pt-3 border-t space-y-1.5 text-xs">
                {order.noteToRestaurant && (
                  <p>
                    <span className="text-gray-400">To restaurant: </span>
                    <span className="text-gray-700">
                      {order.noteToRestaurant}
                    </span>
                  </p>
                )}
                {order.noteToRider && (
                  <p>
                    <span className="text-gray-400">To rider: </span>
                    <span className="text-gray-700">{order.noteToRider}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Items */}
          <div>
            <p className="text-xs font-medium text-gray-500 mb-2">
              Items ({order.items.length})
            </p>
            <div className="rounded-lg border divide-y">
              {order.items.length === 0 && (
                <p className="p-4 text-center text-xs text-gray-500">
                  No items in this order.
                </p>
              )}

              {order.items.map((item) => (
                <div key={item.id} className="p-3.5 flex gap-3">
                  <div className="relative size-12 rounded-md overflow-hidden bg-gray-100 shrink-0">
                    <Image
                      src={item.menuImg || menuImg}
                      alt={item.menuName}
                      fill
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-3">
                      <p className="text-sm font-medium text-gray-900">
                        {item.menuName}
                      </p>
                      <p className="text-sm font-semibold text-gray-900 shrink-0">
                        ₦{Number(item.totalPrice).toLocaleString()}
                      </p>
                    </div>

                    {item.description && (
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                        {item.description}
                      </p>
                    )}

                    <p className="text-xs text-gray-500 mt-1">
                      {item.quantity} × ₦
                      {Number(item.unitPrice).toLocaleString()}
                      {Number(item.discountApplied) > 0 && (
                        <span className="text-[#328420] ml-1.5">
                          (-₦{Number(item.discountApplied).toLocaleString()})
                        </span>
                      )}
                    </p>

                    {item.addonItem?.length > 0 && (
                      <div className="mt-1.5 pl-2 border-l-2 border-gray-200 space-y-0.5">
                        {item.addonItem.map((addon) => (
                          <p
                            key={addon.id}
                            className="text-[11px] text-gray-500"
                          >
                            + {addon.quantity} × {addon.name} (₦
                            {Number(addon.price).toLocaleString()})
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment breakdown */}
          <div className="rounded-lg border p-3.5 space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₦{Number(order.subtotal).toLocaleString()}</span>
            </div>

            {Number(order.discountTotal) > 0 && (
              <div className="flex justify-between text-[#328420]">
                <span>
                  Discount
                  {order.isCoupon && order.couponCode
                    ? ` (${order.couponCode})`
                    : ""}
                </span>
                <span>-₦{Number(order.discountTotal).toLocaleString()}</span>
              </div>
            )}

            <div className="flex justify-between text-gray-600">
              <span>Delivery fee</span>
              <span>
                {order.isFreeDelivery
                  ? "Free"
                  : `₦${Number(order.deliveryFee).toLocaleString()}`}
              </span>
            </div>

            {order.isFreeDelivery && Number(order.freeDeliveryDiscount) > 0 && (
              <div className="flex justify-between text-xs text-gray-400">
                <span>Free delivery waived</span>
                <span>
                  ₦{Number(order.freeDeliveryDiscount).toLocaleString()}
                </span>
              </div>
            )}

            <div className="flex justify-between text-gray-600">
              <span>Service fee</span>
              <span>₦{Number(order.serviceFee).toLocaleString()}</span>
            </div>

            <Separator />

            <div className="flex justify-between font-semibold text-gray-900">
              <span>Total</span>
              <span>₦{Number(order.total).toLocaleString()}</span>
            </div>

            {order.paymentReference && (
              <p className="text-[11px] text-gray-400 pt-1 break-all">
                Ref: {order.paymentReference}
              </p>
            )}
          </div>

          {/* Timeline */}
          <div className="rounded-lg border p-3.5">
            <p className="text-xs font-medium text-gray-500 mb-2">Timeline</p>
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
              {[
                ["Accepted", order.acceptedAt],
                ["Prepared", order.preparedAt],
                ["Ready", order.readyAt],
                ["Assigned", order.assignedAt],
                ["Picked up", order.pickedupAt ?? order.pickupAt],
                ["Rider outside", order.riderOutsideAt],
                ["Delivered", order.deliveredAt],
                ["Cancelled", order.cancelledAt],
              ]
                .filter(([, value]) => Boolean(value))
                .map(([label, value]) => (
                  <div
                    key={label as string}
                    className="flex justify-between gap-2"
                  >
                    <span className="text-gray-400">{label}</span>
                    <span className="text-gray-700 text-right">
                      {formatTimestamp(value as string)}
                    </span>
                  </div>
                ))}
            </div>
          </div>

          {/* Technical Details */}
          <div className="rounded-lg border p-3.5">
            <p className="text-xs font-medium text-gray-500 mb-2">
              Technical details
            </p>
            <div className="space-y-2">
              {technicalDetails.map(({ label, value }) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <span className="shrink-0 text-gray-400">{label}</span>
                  <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5">
                    <span
                      className="truncate font-mono text-gray-700"
                      title={value ?? undefined}
                    >
                      {value || "—"}
                    </span>
                    {value && (
                      <CopyButton text={value} label={`Copy ${label}`} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
