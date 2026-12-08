import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import {
  CampaignTypeEnum,
  PushNotification,
} from "@/lib/services/campaign.service";
import { campaignStatus, campaignType } from "./PushNotificationsTable";
import { Separator } from "../ui/separator";
import Image from "next/image";
import { formatDate3, formatTime3 } from "@/lib/utils";
import { Button } from "../ui/button";

export const campaignTypTitle: Record<CampaignTypeEnum, { title: string }> = {
  GeneralCampaign: { title: "General Campaign" },
  VendorMenuPromotion: {
    title: "Vendor & Menu Promotion",
  },
};

const PushNotifModal = ({
  open,
  onOpenChange,
  notif,
}: {
  open: boolean;
  onOpenChange: (id: string) => void;
  notif: PushNotification;
}) => {
  return (
    <Dialog open={open} onOpenChange={() => onOpenChange(notif.id)}>
      <DialogContent className="px-0 py-5.5 sm:max-w-[640px]! overflow-y-auto! min-h-[300px] max-h-[calc(100vh-2rem)] hide-scrollbar gap-0">
        <DialogHeader className="px-6">
          <DialogTitle className="font-bold">
            {notif.notificationTitle}
          </DialogTitle>
          <div className="flex gap-1.5">
            <span
              className={`${campaignType[notif.campaignTpe].style} inline-flex items-center px-1.5 py-0.5 text-xs font-medium rounded-[4px]`}
            >
              {campaignType[notif.campaignTpe].title}
            </span>

            <span
              className={`${campaignStatus[notif.status].style} inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-0.5 text-xs font-medium`}
            >
              <span
                className={`${campaignStatus[notif.status].dot} h-1.5 w-1.5 rounded-full`}
              />
              {campaignStatus[notif.status].title}
            </span>
          </div>
        </DialogHeader>

        <div className="px-6">
          <Separator className="mb-5 mt-6" />

          {notif.notificationImg && (
            <div className="relative h-[197px] rounded-xl bg-gray-50 overflow-hidden">
              <Image
                src={notif.notificationImg}
                alt={notif.notificationTitle}
                className="size-full object-cover"
                fill
              />
            </div>
          )}

          {notif.campaignTpe === "GeneralCampaign" && (
            <div className="mt-5.5">
              <h3 className="text-sm font-bold">Recepients</h3>
              <div className="flex justify-between items-center">
                <div>
                  <p className="mt-3 text-gray-600">Customers in</p>
                  <p className="text-gray-600">{notif.zoneName}</p>
                </div>

                <p>{notif.recipientCount}</p>
              </div>
              <Separator className="my-2 h-[0.5px]!" />
            </div>
          )}

          {notif.campaignTpe === "VendorMenuPromotion" && (
            <div>
              <div className="mt-5.5">
                <h3 className="text-base font-bold mb-4">Delivery</h3>

                {/* Total Recipients */}
                <div className="flex justify-between items-center">
                  <p className="text-gray-600">Customers in {notif.zoneName}</p>
                  <p className="text-gray-900">
                    {notif.recipientCount?.toLocaleString() || 0}
                  </p>
                </div>

                <Separator className="my-2 h-[0.5px]!" />

                {/* Delivered Progress */}
                <div>
                  <div className="flex justify-between items-center">
                    <p className="text-gray-600">Delivered</p>
                    <p className="text-gray-900">
                      {(notif.successCount || 0).toLocaleString()} (
                      {notif.recipientCount > 0
                        ? Math.round(
                            (notif.successCount / notif.recipientCount) * 100,
                          )
                        : 0}
                      %)
                    </p>
                  </div>
                  <div className="mt-3 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#22C55E] rounded-full transition-all duration-500"
                      style={{
                        width: `${
                          notif.recipientCount > 0
                            ? (notif.successCount / notif.recipientCount) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>

                {/* Failed Progress */}
                <div className="mt-4.5">
                  <div className="flex justify-between items-center ">
                    <p className="text-gray-600">Failed</p>
                    <p className="text-gray-900">
                      {(notif.failureCount || 0).toLocaleString()} (
                      {notif.recipientCount > 0
                        ? Math.round(
                            (notif.failureCount / notif.recipientCount) * 100,
                          )
                        : 0}
                      %)
                    </p>
                  </div>
                  <div className="mt-3 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#E11D48] rounded-full transition-all duration-500"
                      style={{
                        width: `${
                          notif.recipientCount > 0
                            ? (notif.failureCount / notif.recipientCount) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-5.5">
            <h3 className="text-sm font-bold">Details</h3>
            <div className="mt-3 flex justify-between items-center gap-3">
              <p className="text-gray-600 shrink-0">Campaign type</p>
              <p>{campaignTypTitle[notif.campaignTpe].title}</p>
            </div>

            <Separator className="my-2 h-[0.5px]!" />

            <div className="flex justify-between items-center gap-3">
              <p className="text-gray-600 shrink-0">Delivery zone</p>
              <p>{notif.zoneName}</p>
            </div>

            <Separator className="my-2 h-[0.5px]!" />

            <div className="flex justify-between items-center gap-3">
              <p className="text-gray-600 shrink-0">Highlighted vendors</p>
              <ul className="flex flex-col items-end">
                {notif.vendorName.map((n, idx, arr) => (
                  <li key={idx}>{n}</li>
                ))}
              </ul>
            </div>

            <Separator className="my-2 h-[0.5px]!" />

            <div className="mt-3 flex justify-between items-center gap-3">
              <p className="text-gray-600 shrink-0">
                {notif.scheduleAt ? "Scheduled for" : "Published"}
              </p>
              {notif.scheduleAt ? (
                <p>
                  {formatDate3(notif.scheduleAt ?? "")},{" "}
                  {formatTime3(notif.scheduleAt ?? "")}
                </p>
              ) : (
                <p>
                  {formatDate3(notif.sentAt ?? "")},{" "}
                  {formatTime3(notif.sentAt ?? "")}
                </p>
              )}
            </div>

            <Separator className="my-2 h-[0.5px]!" />

            <div className="flex justify-between items-center gap-3">
              <p className="text-gray-600 shrink-0">Created</p>
              <p>
                {formatDate3(notif.createdAt ?? "")},{" "}
                {formatTime3(notif.createdAt ?? "")}
              </p>
            </div>

            <Separator className="mt-2 h-[0.5]!" />
          </div>
        </div>

        <DialogFooter className="mt-5 px-6 flex justify-between bg-transparent">
          {/* <Button
            variant="outline"
            className="h-fit py-2! px-3.5 rounded-md border-muted"
          >
            Edit campaign
          </Button> */}

          <DialogClose className="self-end h-auto px-3 py-2.5 rounded-[4px] bg-primary text-white">
            Close
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PushNotifModal;
