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

          <div className="mt-5.5">
            <h3 className="text-sm font-bold">Recepients</h3>
            <div className="flex justify-between items-center">
              <div>
                <p className="mt-3 text-gray-600">Customers in</p>
                <div className="flex flex-wrap text-gray-600">
                  {notif.zoneName}
                </div>
              </div>

              <p>{notif.recipientCount}</p>
            </div>
          </div>

          <Separator className="mt-2 mb-5.5 h-[0.5px]!" />

          <div>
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
              <p className="text-gray-600 shrink-0">Scheduled for</p>
              {notif.scheduleAt ? (
                <p>
                  {formatDate3(notif.scheduleAt ?? "")},{" "}
                  {formatTime3(notif.scheduleAt ?? "")}
                </p>
              ) : (
                <p>Not scheduled</p>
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

            <Separator className="my-2 h-[0.5]!" />
          </div>
        </div>

        <Separator className="mt-2 mb-5.5 h-[0.5px]!" />

        <DialogFooter className="px-6 flex justify-between">
          {/* <Button
            variant="outline"
            className="h-fit py-2! px-3.5 rounded-md border-muted"
          >
            Edit campaign
          </Button> */}

          <DialogClose className="h-fit py-2! px-3.5 rounded-md border-muted bg-primary text-white">
            Close
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PushNotifModal;
