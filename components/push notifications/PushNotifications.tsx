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
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Separator } from "../ui/separator";
import CampaignType from "./CampaignType";
import { Button } from "../ui/button";
import CampaignStep from "./CampaignStep";
import SelectZone from "./SelectZone";

const campaignType = ["GeneralCampaign", "Vendor/Menu"] as const;

export const createPushNtfn = z.object({
  campaignTpe: z.enum(campaignType, { message: "Campaign type is required" }),
  zoneId: z.array(z.string()).min(1, "Zone Id is required"),
  vendorId: z.array(z.string()).min(1, "Vendor Id is required"),
  menuId: z.string().min(1, "Menu id is required"),
  campaignName: z.string().min(1, "Campaign name is required"),
  notificationTitle: z.string().min(1, "Notification title is required"),
  notificationMessage: z.string().min(1, "Notification message is required"),
  notificationImg: z.string().min(1, "Notification image is required"),
  publishNow: z.boolean(),
  isScheduled: z.boolean(),
  scheduleAt: z.string().min(1, "Schedule time is required"),
});

export type CreatePushNtfnData = z.infer<typeof createPushNtfn>;

const PushNotifications = ({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const [step, setStep] = useState(0);

  const form = useForm<CreatePushNtfnData>({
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

  const campaignType = form.watch("campaignTpe");

  const stepFields = [
    ["campaignTpe"],
    ["zoneId"],
    ["vendorId"],
    [
      "menuId",
      "campaignName",
      "isScheduled",
      "notificationImg",
      "notificationMessage",
      "notificationTitle",
      "publishNow",
      "scheduleAt",
    ],
  ] as const;

  const handleNext = async () => {
    // 1. First, run the standard field validation for the current step

    const isValid = await form.trigger(stepFields[step]);
    if (!isValid) {
      console.log("form errors", form.formState.errors);
      console.log("IsValid? ", isValid);
      return;
    }

    // 2. Get current form values
    const data = form.getValues();

    // 3. Step 0 specific cross-field validations
    if (step === 0) {
      let hasError = false;

      if (!data.campaignTpe || data.campaignTpe.trim() === "") {
        form.setError("campaignTpe", {
          type: "manual",
          message: "Campaign type is required",
        });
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

    if (step === 1) {
      let hasError = false;
      console.log("I started validation");

      if (data.zoneId.length === 0) {
        form.setError("zoneId", {
          type: "manual",
          message: "Select at least one zone",
        });
      }

      console.log("I finished validation");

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
        console.log("Execution reached here");
        return;
      }
    }

    setStep((step) => step + 1);
  };

  const onSubmit = (data: CreatePushNtfnData) => {
    console.log("Submit data:", data);
  };

  const campaignStep = () => {
    switch (step) {
      case 0:
        return <CampaignType />;
      case 1:
        return <SelectZone />;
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

                {step < 4 && (
                  <Button
                    type="button"
                    onClick={handleNext}
                    className="self-end h-auto px-3 py-2.5 rounded-[4px]"
                  >
                    Next
                  </Button>
                )}

                {step === 4 && (
                  <Button
                    type="submit"
                    className="self-end h-auto px-3 py-2.5 rounded-[4px]"
                  >
                    Schedule Campaign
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
