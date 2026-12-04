"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import z from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Separator } from "../ui/separator";
import CampaignType from "./CampaignType";
import { Button } from "../ui/button";
import CampaignStep from "./CampaignStep";
import SelectZone from "./SelectZone";
import SelectVendors from "./SelectVendors";
import ComposeNotification from "./ComposeNotification";
import { useCreateCampaign } from "@/lib/hooks/mutations/useMutateCampaign";
import { Loader } from "lucide-react";

const campaignType = ["GeneralCampaign", "Vendor/Menu"] as const;

export type CampaignType = (typeof campaignType)[number];

export const createPushNtfn = z
  .object({
    campaignTpe: z.enum(campaignType, { message: "Campaign type is required" }),
    zoneId: z.array(z.string()).min(1, "Zone Id is required"),
    vendorId: z.array(z.string()),
    vendorName: z.array(z.string()),
    menuId: z.string(),
    zoneName: z.string().min(1, "zone name is required"),
    campaignName: z.string().min(1, "Campaign name is required"),
    notificationTitle: z.string().min(1, "Notification title is required"),
    notificationMessage: z.string().min(1, "Notification message is required"),
    notificationImg: z.string(),
    publishNow: z.boolean(),
    isSchedule: z.boolean(),
    scheduleAt: z.string().or(z.literal(null)),
  })
  .superRefine((data, ctx) => {
    // Rule 1: Ensure exactly one option is selected
    if (data.publishNow === data.isSchedule) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please select a publishing option.",
        path: ["publishNow"], // Attaches to publishNow
      });
    }

    // Rule 2: Ensure scheduleAt is provided if isScheduled is true
    if (data.isSchedule) {
      if (!data.scheduleAt) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Schedule time is required",
          path: ["scheduleAt"], // Attaches to scheduleAt
        });
      }

      // Rule 2: Ensure scheduleAt is provided and is in the future
      if (data.isSchedule) {
        if (!data.scheduleAt) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Schedule time is required",
            path: ["scheduleAt"],
          });
        } else {
          const selectedDate = new Date(data.scheduleAt);
          const now = new Date();

          // Check if the selected date is in the past
          if (selectedDate < now) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Schedule time must be in the future.",
              path: ["scheduleAt"],
            });
          }
        }
      }
    }
  });

export type CreatePushNtfnData = z.infer<typeof createPushNtfn>;

const PushNotifications = ({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const { mutate: createCampaign, isPending } = useCreateCampaign();
  const [step, setStep] = useState(0);

  const form = useForm<CreatePushNtfnData>({
    resolver: zodResolver(createPushNtfn),
    defaultValues: {
      campaignTpe: undefined,
      zoneId: [],
      vendorId: [],
      vendorName: [],
      zoneName: "",
      menuId: "",
      campaignName: "",
      isSchedule: false,
      notificationImg: "",
      notificationMessage: "",
      notificationTitle: "",
      publishNow: false,
      scheduleAt: null,
    },
  });

  const campaignType = form.watch("campaignTpe");

  const stepFields = [
    ["campaignTpe"],
    ["zoneId"],
    ["vendorId"],
    [
      "menuId",
      "campaignName",
      "isSchedule",
      "notificationImg",
      "notificationMessage",
      "notificationTitle",
      "publishNow",
      "scheduleAt",
    ],
  ] as const;

  useEffect(() => {
    console.log("Form Errors:", form.formState.errors);
  }, [form.formState.errors]);

  const handleNext = async () => {
    // 1. First, run the standard field validation for the current step

    const isValid = await form.trigger(stepFields[step]);
    if (!isValid) {
      console.log("form errors", form.formState.errors);
      console.log("IsValid? ", isValid);
      return;
    }

    // 2. Get current form values
    // const data = form.getValues();

    setStep((step) => step + 1);
  };

  const onSubmit = (data: CreatePushNtfnData) => {
    console.log("Submit data:", data);
    const payload = { ...data };

    if (payload.isSchedule && payload.scheduleAt) {
      // Converts the local input (e.g., "2024-05-20T14:30") to a UTC ISO string
      payload.scheduleAt = new Date(payload.scheduleAt).toISOString();
    }

    createCampaign(payload, {
      onSuccess: () => {
        form.reset();
        onOpenChange(false);
        setStep(0);
      },
    });
  };

  const campaignStep = () => {
    switch (step) {
      case 0:
        return <CampaignType />;
      case 1:
        return <SelectZone />;
      case 2:
        return <SelectVendors handleNext={handleNext} />;
      case 3:
        return <ComposeNotification />;
    }
  };

  return (
    <div>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[calc(100vw-2rem)]! lg:max-w-[940px]! max-h-[520px] pb-3.5 pt-5 px-0 gap-0 overflow-auto hide-scrollbar">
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

          {step === 0 && <Separator className="mt-7 mb-5.5" />}

          {step > 0 && <CampaignStep currentStep={step} setStep={setStep} />}

          <FormProvider {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="px-6">{campaignStep()}</div>

              <Separator className="mt-6.5 mb-3.5" />

              <div className="px-6 flex justify-between">
                {step === 0 && (
                  <Button
                    onClick={() => onOpenChange(false)}
                    variant="ghost"
                    className="self-end h-auto px-3.75 py-2"
                  >
                    Cancel
                  </Button>
                )}

                {step > 0 && (
                  <Button
                    onClick={() => setStep(step - 1)}
                    variant="ghost"
                    className="self-end h-auto px-3.75 py-2"
                  >
                    Back
                  </Button>
                )}

                {step < 3 && (
                  <Button
                    type="button"
                    onClick={handleNext}
                    className="self-end h-auto px-3 py-2.5 rounded-[4px]"
                  >
                    Next
                  </Button>
                )}

                {step === 3 && (
                  <Button
                    type="submit"
                    disabled={isPending}
                    className="self-end h-auto px-3 py-2.5 rounded-[4px]"
                  >
                    {isPending ? "Scheduling Campaign" : "Schedule Campaign"}
                  </Button>
                )}
              </div>
            </form>
          </FormProvider>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PushNotifications;
