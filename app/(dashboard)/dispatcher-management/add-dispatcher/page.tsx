"use client";

import { Suspense, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { ArrowLeft } from "lucide-react";
import { useIsMutating } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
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
import ImageUploadField from "@/components/vendor/menu/ImageUploadField";
import { UploadedImage } from "@/lib/services/image.service";

import { z } from "zod";
import { useRegisterRider } from "@/lib/hooks/mutations/useMutateRider";

export const createDispatcherSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  phoneNumber: z.string().min(10, "Valid phone number is required"),
  emailAddress: z.string().email("Valid email address is required"),
  gender: z.enum(["Male", "Female"], {
    message: "Gender is required",
  }),
  identification: z.enum(["NIN", "BVN", "PASSPORT"], {
    message: "Identification type is required",
  }),
  identificationNumber: z.string().min(4, "Identification number is required"),
  identificationImg: z.string().min(1, "Identification image is required"),
  vehicleType: z.string().min(1, "Vehicle type is required"),
  guarantorName: z.string().min(2, "Guarantor name is required"),
  guarantorNumber: z.string().min(10, "Guarantor phone number is required"),
  referralCode: z.string().optional(),
});

export type CreateDispatcherData = z.infer<typeof createDispatcherSchema>;

const VEHICLE_TYPES = [
  "Motorcycle",
  "Bicycle",
  "Electric scooter",
  "Bike",
] as const;

const AddDispatcher = () => {
  const router = useRouter();
  const [publicId, setPublicId] = useState("");
  const { mutate: registerRider, isPending: isRegistering } =
    useRegisterRider();

  const isUploading = useIsMutating({ mutationKey: ["upload-image"] }) > 0;
  //   const isDeleting = useIsMutating({ mutationKey: ["delete-image"] }) > 0;
  const isImageAction = isUploading;

  const { control, handleSubmit, reset, setValue, setError, clearErrors } =
    useForm<CreateDispatcherData>({
      resolver: zodResolver(createDispatcherSchema),
      defaultValues: {
        fullName: "",
        phoneNumber: "",
        emailAddress: "",
        gender: "Male",
        identification: "NIN",
        identificationNumber: "",
        identificationImg: "",
        vehicleType: "",
        guarantorName: "",
        guarantorNumber: "",
        referralCode: "",
      },
    });

  const onSubmit = async (data: CreateDispatcherData) => {
    // Convert optional empty referralCode to undefined if preferred
    registerRider(data, {
      onSuccess: () => {
        reset();
      },
    });
  };

  const handleUpload = (image: UploadedImage | undefined) => {
    setValue("identificationImg", image?.url ?? "", {
      shouldValidate: true,
    });
    setPublicId(image?.publicId ?? "");
  };

  const handleError = useCallback(
    (message: string | null) => {
      if (message) {
        setError("identificationImg", { type: "manual", message });
      } else {
        clearErrors("identificationImg");
      }
    },
    [setError, clearErrors],
  );

  return (
    <div className="mx-auto max-w-275 pb-10">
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
        <h1 className="text-base font-bold">Add Dispatcher Rider</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <FieldSet className="p-4">
          <FieldLegend className="pt-4 text-base font-bold">
            Dispatcher information
          </FieldLegend>

          <FieldGroup className="grid md:grid-cols-2 gap-6">
            {/* Full Name */}
            <Controller
              control={control}
              name="fullName"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Full name
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    placeholder="e.g Precious Cargoland"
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

            {/* Phone Number */}
            <Controller
              control={control}
              name="phoneNumber"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Phone number
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="tel"
                    placeholder="+2348085454617"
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

            {/* Email Address */}
            <Controller
              control={control}
              name="emailAddress"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Email address
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="email"
                    placeholder="example@gmail.com"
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

            {/* Gender */}
            <Controller
              control={control}
              name="gender"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Gender
                  </FieldLabel>
                  <Select
                    name={field.name}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      className="form-input"
                    >
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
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

            {/* Vehicle Type */}
            <Controller
              control={control}
              name="vehicleType"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Vehicle type
                  </FieldLabel>
                  <Select
                    name={field.name}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      className="form-input"
                    >
                      <SelectValue placeholder="Select vehicle type" />
                    </SelectTrigger>
                    <SelectContent>
                      {VEHICLE_TYPES.map((type) => (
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

            {/* Identification Type */}
            <Controller
              control={control}
              name="identification"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Identification type
                  </FieldLabel>
                  <Select
                    name={field.name}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      className="form-input"
                    >
                      <SelectValue placeholder="Select ID type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NIN">NIN</SelectItem>
                      <SelectItem value="BVN">BVN</SelectItem>
                      <SelectItem value="PASSPORT">PASSPORT</SelectItem>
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

            {/* Identification Number */}
            <Controller
              control={control}
              name="identificationNumber"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Identification number
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    placeholder="e.g 23151234"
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

            {/* Guarantor Name */}
            <Controller
              control={control}
              name="guarantorName"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Guarantor name
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    placeholder="e.g Favour"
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

            {/* Guarantor Number */}
            <Controller
              control={control}
              name="guarantorNumber"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Guarantor phone number
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="tel"
                    placeholder="+2347092239238"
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

            {/* Referral Code */}
            <Controller
              control={control}
              name="referralCode"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Referral code (optional)
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    placeholder="e.g 2ois83"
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

            {/* Identification Image */}
            <Controller
              control={control}
              name="identificationImg"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Identification image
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
          </FieldGroup>

          {/* Actions */}
          <div className="flex items-center justify-between pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => reset()}
              className="px-10 py-2.5 h-auto border-gray-200 text-sm font-medium rounded-sm"
            >
              Reset
            </Button>
            <Button
              type="submit"
              disabled={isRegistering || isImageAction}
              className="px-10 py-2.5 h-auto text-sm font-medium rounded-sm bg-primary/15 text-[#8B4513] hover:bg-[#fcd5be]"
            >
              {isRegistering ? "Creating..." : "Create"}
            </Button>
          </div>
        </FieldSet>
      </form>
    </div>
  );
};

export default function AddDispatcherPageContent() {
  return (
    <Suspense>
      <AddDispatcher />
    </Suspense>
  );
}
