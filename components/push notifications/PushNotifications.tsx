"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const campaignType = ["GeneralCampaign", "Vendor/Menu"] as const;

export const createPushNtfn = z.object({
  campaignTpe: z.enum(campaignType, { message: "Campaign type is required" }),
  zoneId: z.array(z.string(), { message: "Zone Id is required" }),
  vendorId: z.array(z.string(), { message: "Vendor Id is required" }),
  menuId: z.string().min(1, "Menu id is required"),
  campaignName: z.string().min(1, "Campaign name is required"),
  notificationTitle: z.string().min(1, "Notification title is required"),
  notificationMessage: z.string().min(1, "Notification message is required"),
  notificationImg: z.string().min(1, "Notification image is required"),
  publishNow: z.boolean(),
  isScheduled: z.boolean(),
  scheduleAt: z.string().min(1, "Schedule time is required"),
});

type CreatePushNtfnData = z.infer<typeof createPushNtfn>;

const PushNotifications = ({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const [step, setStep] = useState(1);

  const { watch } = useForm<CreatePushNtfnData>({
    resolver: zodResolver(createPushNtfn),
    defaultValues: {
      campaignTpe: undefined,
      zoneId: [],
      vendorId: [],
      menuId: "",
      campaignName: "",
      isScheduled: false,
      notificationImg: "",
      notificationMessage: "",
      notificationTitle: "",
      publishNow: false,
      scheduleAt: "",
    },
  });

  const campaignType = watch("campaignTpe");

  return (
    <div>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="pb-3.5 pt-5 px-0">
          <DialogHeader className="px-6 gap-0.5">
            <DialogTitle className="text-[17px] font-bold text-gray-900">
              Create Push Notification
            </DialogTitle>
            <DialogDescription className="text-xs">
              {step > 0 &&
                campaignType === "GeneralCampaign" &&
                "General Campaign"}
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PushNotifications;
