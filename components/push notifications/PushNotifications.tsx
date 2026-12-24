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
import SelectFoodItem from "./SelectFoodItem";
import { useIsMutating } from "@tanstack/react-query";

const campaignType = ["GeneralCampaign", "VendorMenuPromotion"] as const;
export type CampaignType = (typeof campaignType)[number];

export const createPushNtfn = z
  .object({
    campaignTpe: z.enum(campaignType, { message: "Campaign type is required" }),
    zoneId: z.array(z.string()).min(1, "Zone Id is required"),
    zoneName: z.array(z.string()),
    vendorId: z.array(z.string()),
    vendorName: z.array(z.string()),
    menuId: z.string(), // Ensure menuId is required if needed
    campaignName: z.string().min(1, "Campaign name is required"),
    notificationTitle: z.string().min(1, "Notification title is required"),
    notificationMessage: z.string().min(1, "Notification message is required"),
    notificationImg: z.string(),
    publishNow: z.boolean(),
    isSchedule: z.boolean(),
    scheduleAt: z.string().or(z.literal(null)),
  })
  .superRefine((data, ctx) => {
    if (data.publishNow === data.isSchedule) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please select a publishing option.",
        path: ["publishNow"],
      });
    }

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
        if (selectedDate < now) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Schedule time must be in the future.",
            path: ["scheduleAt"],
          });
        }
      }
    }
  });

export type CreatePushNtfnData = z.infer<typeof createPushNtfn>;

const buttonLabels = {
  schedule: { idle: "Schedule Campaign", pending: "Scheduling Campaign" },
  publish: { idle: "Publish Now", pending: "Publishing Now" },
  default: { idle: "Submit", pending: "Submitting..." },
};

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
      zoneName: [],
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

  const isUploadingImg = useIsMutating({ mutationKey: ["upload-image"] }) > 0;
  const campaignType = form.watch("campaignTpe");
  const isSchedule = form.watch("isSchedule");
  const isPublish = form.watch("publishNow");
  const isVendorPromo = campaignType === "VendorMenuPromotion";

  useEffect(() => {
    console.log("Form Errors: ", form.formState.errors);
  }, [form.formState.errors]);

  // 1. Define the fields to validate for each step dynamically
  const stepFields = isVendorPromo
    ? [
        ["campaignTpe"],
        ["zoneId"],
        ["vendorId"],
        ["menuId"], // Food item step validation
        [
          "campaignName",
          "isSchedule",
          "notificationImg",
          "notificationMessage",
          "notificationTitle",
          "publishNow",
          "scheduleAt",
        ],
      ]
    : [
        ["campaignTpe"],
        ["zoneId"],
        ["vendorId"],
        [
          "campaignName",
          "isSchedule",
          "notificationImg",
          "notificationMessage",
          "notificationTitle",
          "publishNow",
          "scheduleAt",
        ],
      ];

  const totalSteps = stepFields.length;
  const isLastStep = step === totalSteps - 1;

  // 2. Safety mechanism: If user goes back, changes campaign type, and steps decrease
  useEffect(() => {
    if (step >= totalSteps) {
      setStep(totalSteps - 1);
    }
  }, [totalSteps, step]);

  const handleNext = async () => {
    const isValid = await form.trigger(stepFields[step] as any);
    if (!isValid) {
      console.log("form errors", form.formState.errors);
      return;
    }

    // Get current form values
    const data = form.getValues();

    if (step === 1) {
      let hasError = false;

      if (!data.zoneId || data.zoneName.length === 0) {
        form.setError("vendorId", {
          type: "manual",
          message: "Vendor is required",
        });
        hasError = true;
      }
      if (!data.zoneName || data.zoneName.length === 0) {
        form.setError("zoneName", {
          type: "manual",
          message: "zone name is required",
        });
        hasError = true;
      }

      if (hasError) {
        // Focus on the first error field
        const firstError = Object.keys(
          form.formState.errors,
        )[0] as keyof CreatePushNtfnData;
        if (firstError) {
          const element = document.querySelector(
            `[name="${firstError}"]`,
          ) as HTMLElement;
          if (element) element.focus();
        }
        return;
      }
    }

    if (isVendorPromo) {
      let hasError = false;

      if (step === 2) {
        if (!data.vendorId || data.vendorId.length === 0) {
          form.setError("vendorId", {
            type: "manual",
            message: "Vendor is required",
          });
          hasError = true;
        }
        if (!data.vendorName || data.vendorName.length === 0) {
          form.setError("vendorId", {
            type: "manual",
            message: "Vendor name is required",
          });
          hasError = true;
        }
      }

      if (step === 3 && !data.menuId && data.menuId.trim() === "") {
        form.setError("menuId", {
          type: "manual",
          message: "Menu id is required",
        });
        hasError = true;
      }

      if (hasError) {
        // Focus on the first error field
        const firstError = Object.keys(
          form.formState.errors,
        )[0] as keyof CreatePushNtfnData;
        if (firstError) {
          const element = document.querySelector(
            `[name="${firstError}"]`,
          ) as HTMLElement;
          if (element) element.focus();
        }
        return;
      }
    }

    setStep((prev) => prev + 1);
  };

  const onSubmit = (data: CreatePushNtfnData) => {
    const payload = { ...data };

    if (payload.isSchedule && payload.scheduleAt) {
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

  // 3. Render the correct component based on step and campaign type
  const campaignStep = () => {
    if (step === 0) return <CampaignType />;
    if (step === 1) return <SelectZone />;

    if (isVendorPromo) {
      if (step === 2) return <SelectVendors handleNext={handleNext} />;
      if (step === 3) return <SelectFoodItem />;
      if (step === 4) return <ComposeNotification />;
    } else {
      if (step === 2) return <SelectVendors handleNext={handleNext} />;
      if (step === 3) return <ComposeNotification />;
    }
  };

  const submitIntent = isSchedule
    ? "schedule"
    : isPublish
      ? "publish"
      : "default";

  const currentLabel = buttonLabels[submitIntent];
  const isSubmitDisabled = isPending || isUploadingImg;

  return (
    <div>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[calc(100vw-2rem)]! lg:max-w-[940px]! max-h-[calc(100vh-6rem)] md:max-h-[520px] pb-3.5 pt-5 px-0 gap-0 overflow-auto hide-scrollbar">
          <DialogHeader className="px-6 gap-0.5">
            <DialogTitle className="text-[17px] font-bold text-gray-900">
              Create Push Notification
            </DialogTitle>
            <DialogDescription className="text-xs">
              {step > 0
                ? campaignType === "GeneralCampaign"
                  ? "General Campaign"
                  : "Vendor & Menu Promotion"
                : ""}
            </DialogDescription>
          </DialogHeader>

          {step === 0 && <Separator className="mt-7 mb-5.5" />}

          {step > 0 && (
            <CampaignStep
              isVendorPromo={isVendorPromo}
              currentStep={step}
              setStep={setStep}
            />
          )}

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
                    type="button"
                    onClick={() => setStep(step - 1)}
                    variant="ghost"
                    className="self-end h-auto px-3.75 py-2"
                  >
                    Back
                  </Button>
                )}

                {!isLastStep && (
                  <Button
                    type="button"
                    onClick={handleNext}
                    className="self-end h-auto px-3 py-2.5 rounded-[4px]"
                  >
                    Next
                  </Button>
                )}

                {isLastStep && (
                  <Button
                    type="submit"
                    disabled={isSubmitDisabled}
                    className="self-end h-auto px-3 py-2.5 rounded-[4px]"
                  >
                    {isPending ? currentLabel.pending : currentLabel.idle}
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
