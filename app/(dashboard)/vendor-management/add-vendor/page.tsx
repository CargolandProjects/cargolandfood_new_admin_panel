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
import { useGetCuisines } from "@/lib/hooks/queries/useCuisines";

import { z } from "zod";
import { useRegisterVendor } from "@/lib/hooks/mutations/useMutateVendor";

export const createVendorSchema = z.object({
  country: z.string().min(1, "Country is required"),
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  mobileNumber: z.string().min(10, "Valid mobile number is required"),
  businessCategory: z.string().min(1, "Business category is required"),
  businessEmail: z.string().email("Valid business email is required"),
  businessAddress: z.string().min(5, "Business address is required"),
  businessName: z.string().min(2, "Business name is required"),
  cuisineType: z.string().min(1, "Cuisine type is required"),
  socialAccount: z
    .string()
    .url("Enter a valid URL")
    .optional()
    .or(z.literal("")),
  profileImg: z.string().min(1, "Profile image is required").or(z.literal("")),
});

export type CreateVendorData = z.infer<typeof createVendorSchema>;

const COUNTRIES = ["Nigeria"] as const;

const BUSINESS_CATEGORIES = ["Restaurant", "Market", "Grocery"] as const;

const AddVendorPageContent = () => {
  const router = useRouter();
  const [publicId, setPublicId] = useState("");
  const { data: cuisines, isFetching: isCuisineLoading } = useGetCuisines();
  const { mutate: registerVendor, isPending: isRegistering } =
    useRegisterVendor();

  const isUploading = useIsMutating({ mutationKey: ["upload-image"] }) > 0;
  //   const isDeleting = useIsMutating({ mutationKey: ["delete-image"] }) > 0;
  const isImageAction = isUploading;

  const { control, handleSubmit, reset, setValue, setError, clearErrors } =
    useForm<CreateVendorData>({
      resolver: zodResolver(createVendorSchema),
      defaultValues: {
        country: "Nigeria",
        firstName: "",
        lastName: "",
        mobileNumber: "",
        businessCategory: "",
        businessEmail: "",
        businessAddress: "",
        businessName: "",
        cuisineType: "",
        socialAccount: "",
        profileImg: "",
      },
    });

  const onSubmit = async (data: CreateVendorData) => {
    registerVendor(data, {
      onSuccess: () => {
        reset();
      },
    });
  };

  const handleUpload = (image: UploadedImage | undefined) => {
    setValue("profileImg", image?.url ?? "", { shouldValidate: true });
    setPublicId(image?.publicId ?? "");
  };

  const handleError = useCallback(
    (message: string | null) => {
      if (message) {
        setError("profileImg", { type: "manual", message });
      } else {
        clearErrors("profileImg");
      }
    },
    [setError, clearErrors],
  );

  return (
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
        <h1 className="text-base font-bold">Add Vendor</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <FieldSet className="p-4">
          <FieldLegend className="pt-2 md:pt-4 text-base font-bold">
            Vendor information
          </FieldLegend>

          <FieldGroup className="grid md:grid-cols-2 gap-6">
            {/* Country */}
            <Controller
              control={control}
              name="country"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Country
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
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent>
                      {COUNTRIES.map((country) => (
                        <SelectItem key={country} value={country}>
                          {country}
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

            {/* First Name */}
            <Controller
              control={control}
              name="firstName"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    First name
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    placeholder="e.g John"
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

            {/* Last Name */}
            <Controller
              control={control}
              name="lastName"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Last name
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    placeholder="e.g Doe"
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

            {/* Mobile Number */}
            <Controller
              control={control}
              name="mobileNumber"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Mobile number
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="tel"
                    placeholder="+2348012345678"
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

            {/* Business Name */}
            <Controller
              control={control}
              name="businessName"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Business name
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    placeholder="e.g John Foods"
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

            {/* Business Category */}
            <Controller
              control={control}
              name="businessCategory"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Business category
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
                      <SelectValue placeholder="Select business category" />
                    </SelectTrigger>
                    <SelectContent>
                      {BUSINESS_CATEGORIES.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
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

            {/* Business Email */}
            <Controller
              control={control}
              name="businessEmail"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Business email
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="email"
                    placeholder="business@example.com"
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

            {/* Cuisine Type */}
            <Controller
              control={control}
              name="cuisineType"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Cuisine type
                  </FieldLabel>
                  <Select
                    name={field.name}
                    value={field.value ?? ""}
                    onValueChange={field.onChange}
                    disabled={isCuisineLoading}
                  >
                    <SelectTrigger
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      className="form-input"
                    >
                      <SelectValue
                        placeholder={
                          isCuisineLoading ? "loading..." : "Select a cuisine"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {(cuisines || []).map((cuisine) => (
                        <SelectItem key={cuisine.id} value={cuisine.name}>
                          {cuisine.name}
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

            {/* Business Address */}
            <Controller
              control={control}
              name="businessAddress"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Business address
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    placeholder="e.g 12 Allen Avenue, Ikeja, Lagos"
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

            {/* Social Account */}
            <Controller
              control={control}
              name="socialAccount"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Social account (optional)
                  </FieldLabel>
                  <Input
                    {...field}
                    value={field.value ?? ""}
                    id={field.name}
                    type="url"
                    placeholder="https://instagram.com/johnfoods"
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

            {/* Profile Image */}
            <Controller
              control={control}
              name="profileImg"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="field">
                  <FieldLabel htmlFor={field.name} className="form-label">
                    Profile image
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
              {isRegistering ? "Saving..." : "Save"}
            </Button>
          </div>
        </FieldSet>
      </form>
    </div>
  );
};

export default function AddVendorPage() {
  return (
    <Suspense>
      <AddVendorPageContent />
    </Suspense>
  );
}
