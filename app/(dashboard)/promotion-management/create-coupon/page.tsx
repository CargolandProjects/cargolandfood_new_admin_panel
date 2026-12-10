"use client";

import LoadingOverlay from "@/components/LoadingOverlay";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import CouponSuccessModal from "@/components/vendor/promotion/CouponModal";
import { toISODate } from "@/components/vendor/promotion/CreatePromoPageContent";
import { useCreateCoupon } from "@/lib/hooks/mutations/useMutateCoupon";
import { useCouponById } from "@/lib/hooks/queries/useCoupons";
import { useSession } from "@/lib/providers/SessionProvider";
import { Coupon } from "@/lib/services/coupon.service";
import { formatDateForInput, formatTimeForInput } from "@/lib/utils/formatTime";
import { formatNumber } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import z from "zod";

const socialMedia = [
  "Facebook",
  "Instagram",
  "Google",
  "TikTok",
  "YouTube",
] as const;

const couponType = ["Discount"] as const;

export const createCouponSchema = z
  .object({
    // campaignName: z.string().min(1, "Campaign name is required"),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
    coupon: z.enum(couponType, { message: "Please select a coupon type" }),
    socialMedia: z.enum(socialMedia, {
      message: "Please select a social media platform",
    }),
    discountPercent: z.string().min(1, "Discount percentage is required"),
  })
  .superRefine((data, ctx) => {
    // Wait until all four pieces are present before cross-field checks
    if (!data.startDate || !data.startTime || !data.endDate || !data.endTime) {
      return;
    }

    const start = new Date(`${data.startDate}T${data.startTime}`);
    const end = new Date(`${data.endDate}T${data.endTime}`);
    const now = new Date();

    if (Number.isNaN(start.getTime())) {
      ctx.addIssue({
        code: "custom",
        path: ["startDate"],
        message: "Invalid start date or time",
      });
      return;
    }

    if (Number.isNaN(end.getTime())) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "Invalid end date or time",
      });
      return;
    }

    if (start <= now) {
      ctx.addIssue({
        code: "custom",
        path: ["startDate"],
        message: "Start date and time must be in the future",
      });
    }

    if (end <= start) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date and time must be after the start",
      });
    }
  });

export type CreateCouponData = z.infer<typeof createCouponSchema>;

const SUBMIT_LABELS = {
  create: { idle: "Create", pending: "Creating..." },
  edit: { idle: "Update", pending: "Updating..." },
} as const;

type ActionMode = keyof typeof SUBMIT_LABELS;
interface CreatedCoupon {
  open: boolean;
  coupon: Coupon | null;
}

function CouponPageContent() {
  const [couponData, setCouponData] = useState<CreatedCoupon>({
    open: false,
    coupon: null,
  });
  const { mutate: createCoupon, isPending: isCreating } = useCreateCoupon();
  const { control, handleSubmit, watch, reset } = useForm<CreateCouponData>({
    resolver: zodResolver(createCouponSchema),
    defaultValues: {
      coupon: undefined,
      socialMedia: undefined,
      discountPercent: "",
      startDate: "",
      endDate: "",
      startTime: "",
      endTime: "",
    },
  });

  const router = useRouter();
  const session = useSession();

  const searchParams = useSearchParams();
  const couponId = searchParams.get("couponId") ?? "";
  const action = searchParams.get("action");
  const isEditMode = action === "edit";

  const { data: coupon, isLoading } = useCouponById(couponId);

  useEffect(() => {
    if (!isEditMode || !coupon) return;

    const data = {
      ...coupon,
      discountPercent: coupon.discountPercent.toString(),
    };

    reset({
      coupon: data.coupon,
      socialMedia: data.socialMedia,
      discountPercent: data.discountPercent,
      startDate: formatDateForInput(data.startDate),
      endDate: formatDateForInput(data.endDate),
      startTime: formatTimeForInput(data.startTime),
      endTime: formatTimeForInput(data.endTime),
    });
  }, [coupon, isEditMode]);

  const startDate = watch("startDate");
  const endDate = watch("endDate");
  const startTime = watch("startTime");

  const todayISO = toISODate(new Date()); // YYYY-MM-DD in local time
  const now = new Date();
  const currentTimeHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  // Start time is only bounded by "now" when the start date is today
  const startTimeMin = startDate === todayISO ? currentTimeHHMM : undefined;

  // End time is only bounded by start time when both dates match
  const endTimeMin =
    endDate && startDate && endDate === startDate ? startTime : undefined;

  const onSubmit = (data: CreateCouponData) => {
    if (!session) return;

    const payload = {
      ...data,
      discountPercent: Number(data.discountPercent),
      createdBy: session.id,
    };
    createCoupon(payload, {
      onSuccess: (res) => {
        reset();
        setCouponData({ open: true, coupon: res.data });
      },
    });
  };

  const handleOpenChange = (v: boolean) => {
    setCouponData((prev) => ({
      ...prev,
      open: v,
    }));
  };

  const isAction = isCreating;

  const mode: ActionMode = isEditMode ? "edit" : "create";
  const isPendingAction = isEditMode ? false : isCreating;
  const submitLabel = SUBMIT_LABELS[mode][isPendingAction ? "pending" : "idle"];

  return (
    <>
      <LoadingOverlay loading={isLoading} />

      <div className="mx-auto max-w-275">
        {/* Top bar */}
        <div className="mb-6 flex items-center gap-6">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="p-2 gap-1 border-gray-200 text-neutral-500 text-xs rounded-md"
          >
            <ArrowLeft className="size-4" />
            Back
          </Button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <FieldSet className="p-4">
            <FieldGroup className="grid md:grid-cols-2 gap-6">
              {/* coupon type */}
              <Controller
                control={control}
                name="coupon"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="field">
                    <FieldLabel htmlFor={field.name} className="form-label">
                      Coupon Code
                    </FieldLabel>
                    <Select
                      name={field.name}
                      value={field.value ?? ""}
                      onValueChange={field.onChange ?? ""}
                    >
                      <SelectTrigger
                        id={field.name}
                        aria-invalid={fieldState.invalid}
                        className="form-input !h-14 relative"
                      >
                        <SelectValue placeholder={field.value || "Discount"} />
                      </SelectTrigger>

                      <SelectContent>
                        {couponType.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && (
                      <FieldError
                        errors={[fieldState.error]}
                        className="form-error"
                      />
                    )}
                  </Field>
                )}
              />

              {/* Discount value */}
              <Controller
                control={control}
                name="discountPercent"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="field">
                    <FieldLabel htmlFor={field.name} className="form-label">
                      Discount value
                    </FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      value={formatNumber(field.value)}
                      onChange={(e) =>
                        field.onChange(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="20%"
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

              {/* Start date */}
              <Controller
                control={control}
                name="startDate"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="field">
                    <FieldLabel htmlFor={field.name} className="form-label">
                      Start date
                    </FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      type="date"
                      min={todayISO}
                      placeholder="mm/dd/yyyy"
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

              {/* End date */}
              <Controller
                control={control}
                name="endDate"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="field">
                    <FieldLabel htmlFor={field.name} className="form-label">
                      End date
                    </FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      type="date"
                      min={startDate || todayISO}
                      placeholder="mm/dd/yyyy"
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

              {/* Start time */}
              <Controller
                control={control}
                name="startTime"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="field">
                    <FieldLabel htmlFor={field.name} className="form-label">
                      Start time
                    </FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      type="time"
                      min={startTimeMin}
                      placeholder="00:00 AM"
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

              {/* End time */}
              <Controller
                control={control}
                name="endTime"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="field">
                    <FieldLabel htmlFor={field.name} className="form-label">
                      End time
                    </FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      type="time"
                      min={endTimeMin}
                      placeholder="11:59 PM"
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

              {/* social media target */}
              <Controller
                control={control}
                name="socialMedia"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="field">
                    <FieldLabel htmlFor={field.name} className="form-label">
                      List of social media
                    </FieldLabel>
                    <Select
                      name={field.name ?? ""}
                      value={field.value ?? ""}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger
                        id={field.name}
                        aria-invalid={fieldState.invalid}
                        className="form-input !h-14 relative"
                      >
                        <SelectValue
                          placeholder={field.value || "social media"}
                        />
                      </SelectTrigger>

                      <SelectContent>
                        {socialMedia.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && (
                      <FieldError
                        errors={[fieldState.error]}
                        className="form-error"
                      />
                    )}
                  </Field>
                )}
              />
            </FieldGroup>
          </FieldSet>

          {/* Actions */}
          <div className="flex items-center justify-between pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              className="px-10 py-2.5 h-auto border-gray-200 text-sm font-medium rounded-sm"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isAction}
              className="px-10 py-2.5 h-auto text-sm font-medium rounded-sm bg-primary/15 text-[#8B4513] hover:bg-[#fcd5be]"
            >
              {submitLabel}
            </Button>
          </div>
        </form>
      </div>

      <CouponSuccessModal
        open={couponData.open}
        onOpenChange={handleOpenChange}
        coupon={couponData.coupon}
      />
    </>
  );
}

export default function CouponPage() {
  return (
    <Suspense>
      <CouponPageContent />
    </Suspense>
  );
}
