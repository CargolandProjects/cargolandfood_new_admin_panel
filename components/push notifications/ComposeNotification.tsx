import { Controller, useFormContext } from "react-hook-form";
import { CampaignType, CreatePushNtfnData } from "./PushNotifications";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "../ui/field";
import { Separator } from "../ui/separator";
import { Input } from "../ui/input";
import ImageUploadField from "../vendor/menu/ImageUploadField";
import { UploadedImage } from "@/lib/services/image.service";
import { useCallback, useMemo, useState } from "react";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { useVendorMenu } from "@/lib/hooks/queries/useVendor";
import ExpandableNameList from "../ExpandableNameList";

const campaignType: Record<CampaignType, string> = {
  GeneralCampaign: "General Campaign",
  VendorMenuPromotion: "Vendor & Menu Promotion",
};

const ComposeNotification = () => {
  const {
    control,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useFormContext<CreatePushNtfnData>();
  const [publicId, setPublicId] = useState("");

  const vId = watch("vendorId")?.[0] ?? "";
  const menuId = watch("menuId");

  const { data } = useVendorMenu(vId);
  const menu = data?.data ?? [];
  const menuName = menu.find((m) => m.id === menuId)?.name || "";

  const campaignTpe = watch("campaignTpe");
  const zoneName = watch("zoneName");
  const vendorNames = watch("vendorName");
  const publishNow = watch("publishNow");
  const isSchedule = watch("isSchedule");

  // 2. Derive the selected value for the RadioGroup
  const selectedOption = publishNow ? "now" : isSchedule ? "scheduled" : "";

  // 3. Handle the change by updating BOTH booleans to maintain exclusivity
  const handleValueChange = (value: string) => {
    if (value === "now") {
      setValue("publishNow", true, { shouldValidate: true });
      setValue("isSchedule", false, { shouldValidate: true });
      // Optional: clear the schedule date if they switch to "now"
      setValue("scheduleAt", null);
    } else if (value === "scheduled") {
      setValue("publishNow", false, { shouldValidate: true });
      setValue("isSchedule", true, { shouldValidate: true });
    }
  };

  const handleUpload = (image: UploadedImage | undefined) => {
    setValue("notificationImg", image?.url ?? "", { shouldValidate: true });
    setPublicId(image?.publicId ?? "s");
  };

  const handleError = useCallback(
    (message: string | null) => {
      if (message) {
        setError("notificationImg", { type: "manual", message });
      } else {
        clearErrors("notificationImg");
      }
    },
    [setError, clearErrors],
  );

  // 1. Calculate the minimum allowed date (current time in local format)
  const minDateTime = useMemo(() => {
    const now = new Date();
    // Adjust for timezone offset so it shows the correct local time
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    // Slices to "YYYY-MM-DDThh:mm"
    return now.toISOString().slice(0, 16);
  }, []);

  return (
    <FieldSet>
      <FieldLegend className="font-bold leading-5.5">
        Newly joined vendors in <ExpandableNameList names={zoneName ?? []} />
      </FieldLegend>
      <FieldDescription className="leading-5">
        Write what customers in the selected zone(s) will see.
      </FieldDescription>

      {/* previous steps summary */}
      <div className="py-1 px-3.5 border rounded-lg">
        <div className="flex justify-between py-2.25">
          <p className="text-neutral-600">Campaign type</p>
          <p>{campaignType[campaignTpe]}</p>
        </div>

        <Separator />

        <div className="flex justify-between py-2.25">
          <p className="text-neutral-600 shrink-0">Selected zone</p>
          <p>
            <div className="text-right">
              {zoneName?.length ? (
                <ExpandableNameList names={zoneName} className="justify-end" />
              ) : (
                <span className="text-gray-500 italic">No zone selected</span>
              )}
            </div>
          </p>
        </div>

        <Separator className="h-[0.5px]!" />

        {/* Selected vendors */}
        <div className="flex justify-between py-2.25">
          <p className="text-neutral-600 shrink-0">Selected vendors</p>
          {vendorNames?.length === 0 && (
            <p className="text-gray-500 italic">No vendors selected</p>
          )}
          {vendorNames?.length > 0 && (
            <div className="pl-5 justify-end flex flex-wrap">
              {vendorNames.map((name, idx) => (
                <p key={idx} className="flex">
                  {name}
                  {idx < vendorNames.length - 1 && (
                    <span className="mr-1 text-gray-500"> ,</span>
                  )}
                </p>
              ))}
            </div>
          )}
        </div>

        <Separator />

        {campaignTpe === "VendorMenuPromotion" && (
          <div className="flex justify-between py-2.25">
            <p className="text-neutral-600">Selected food item</p>
            <p>{menuName}</p>
          </div>
        )}
      </div>

      <FieldGroup>
        {/* campaign name */}
        <Controller
          control={control}
          name="campaignName"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="field">
              <FieldLabel htmlFor={field.name} className="form-label">
                Campaign name
              </FieldLabel>
              <Input
                {...field}
                id={field.name}
                placeholder="e.g New vendors in lekki"
                aria-invalid={fieldState.invalid}
                className="form-input"
              />
              {fieldState.invalid && (
                <FieldError
                  errors={[fieldState.error]}
                  className="form-error"
                />
              )}
            </Field>
          )}
        />

        {/* notification title */}
        <Controller
          control={control}
          name="notificationTitle"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="field">
              <FieldLabel htmlFor={field.name} className="form-label">
                Notification title
              </FieldLabel>

              <Input
                {...field}
                id={field.name}
                placeholder="New vendors have joined your area"
                aria-invalid={fieldState.invalid}
                className="form-input"
              />

              {fieldState.invalid && (
                <FieldError
                  errors={[fieldState.error]}
                  className="form-error"
                />
              )}
            </Field>
          )}
        />

        {/* notification title */}
        <Controller
          control={control}
          name="notificationMessage"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="field">
              <FieldLabel htmlFor={field.name} className="form-label">
                Notification message
              </FieldLabel>

              <Input
                {...field}
                id={field.name}
                placeholder="Exciting news!"
                aria-invalid={fieldState.invalid}
                className="form-input"
              />

              {fieldState.invalid && (
                <FieldError
                  errors={[fieldState.error]}
                  className="form-error"
                />
              )}
            </Field>
          )}
        />

        {/* notification image */}
        <Controller
          control={control}
          name="notificationImg"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="field">
              <FieldLabel htmlFor={field.name} className="form-label">
                Notification image (optional)
              </FieldLabel>
              <ImageUploadField
                value={field.value}
                onChange={handleUpload}
                onBlur={field.onBlur}
                onError={handleError}
                invalid={fieldState.invalid}
                publicId={publicId}
              />
              {fieldState.invalid && (
                <FieldError
                  errors={[fieldState.error]}
                  className="form-error"
                />
              )}
            </Field>
          )}
        />

        {/* publish option */}
        <FieldSet>
          <FieldLegend className="text-sm! form-label">
            Publishing option
          </FieldLegend>

          <RadioGroup
            value={selectedOption}
            onValueChange={handleValueChange}
            className="grid md:grid-cols-2 gap-3 mt-1.5"
          >
            <FieldLabel
              htmlFor="timing-now"
              className="p-4 md:p-4.25 border-[1.5px]! rounded-[16px]! border-neutral-200 has-data-checked:border-primary dark:has-data-checked:border-primary cursor-pointer"
            >
              <Field orientation="horizontal" className="p-0!">
                <FieldContent className="gap-0.75 min-w-full">
                  <FieldTitle className="text-base font-bold">
                    Publish now
                  </FieldTitle>
                  <FieldDescription
                    className={`${publishNow ? "text-primary" : ""} text-xs font-normal leading-[16.8px]`}
                  >
                    Send right away
                  </FieldDescription>
                </FieldContent>
                <RadioGroupItem
                  value="now"
                  id="timing-now"
                  className="size-5 border-2 border-neutral-400 sr-only"
                />
              </Field>
            </FieldLabel>

            <FieldLabel
              htmlFor="timing-schedule"
              className="p-4 md:p-4.25 border-[1.5px]! rounded-[16px]! border-neutral-200 has-data-checked:border-primary dark:has-data-checked:border-primary  cursor-pointer"
            >
              <Field orientation="horizontal" className="p-0!">
                <FieldContent className="gap-0.75 min-w-full">
                  <FieldTitle className="text-base font-bold">
                    Schedule
                  </FieldTitle>
                  <FieldDescription
                    className={`${isSchedule ? "text-primary" : ""} text-xs font-normal leading-[16.8px]`}
                  >
                    Pick a future date and time.
                  </FieldDescription>
                </FieldContent>
                <RadioGroupItem
                  value="scheduled"
                  id="timing-schedule"
                  className="size-5 border-2 border-neutral-400 sr-only"
                />
              </Field>
            </FieldLabel>
          </RadioGroup>
          {errors.publishNow && <FieldError errors={[errors.publishNow]} />}
        </FieldSet>

        {isSchedule && (
          <Controller
            control={control}
            name="scheduleAt"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="field">
                <FieldLabel htmlFor={field.name} className="form-label">
                  Send at (Africa/Lagos, WAT)
                </FieldLabel>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  id={field.name}
                  type="datetime-local"
                  min={minDateTime}
                  placeholder="12/20/2026, 10:00 AM"
                  aria-invalid={fieldState.invalid}
                  className="form-input"
                />
                {fieldState.invalid && (
                  <FieldError
                    errors={[fieldState.error]}
                    className="form-error"
                  />
                )}
              </Field>
            )}
          />
        )}
      </FieldGroup>
    </FieldSet>
  );
};

export default ComposeNotification;
