import { Controller, useFormContext } from "react-hook-form";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "../ui/field";
import { CreatePushNtfnData } from "./PushNotifications";
import { Checkbox } from "../ui/checkbox";
import { useCampaignVendors } from "@/lib/hooks/queries/useCampaign";
import Image from "next/image";
import { menuImg } from "@/assets/images";
import { formatDate3 } from "@/lib/utils";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";

const SelectVendors = ({ handleNext }: { handleNext: () => void }) => {
  const { control, watch, setValue } = useFormContext<CreatePushNtfnData>();
  const zoneId = watch("zoneId")[0];
  const { data, isLoading } = useCampaignVendors(zoneId);
  const vendors = data?.vendors || [];

  const vendorCount = watch("vendorId").length;
  const vendorNames = watch("vendorName");

  return (
    <Controller
      control={control}
      name="vendorId"
      render={({ field, fieldState }) => (
        <FieldSet>
          <div className="flex justify-between">
            <div className="space-y-2.5! ">
              <FieldLegend className="font-bold leading-5.5">
                Newly joined vendors in Lekki
              </FieldLegend>
              <FieldDescription className="leading-5">
                Newest first · {vendorCount} of {vendors.length} selected
              </FieldDescription>
            </div>

            <Button
              onClick={handleNext}
              variant="outline"
              className="h-fit py-2! px-3.5 rounded-md"
            >
              Skip this step
            </Button>
          </div>

          {isLoading && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 mt-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="p-4 md:p-4.25 border-[1.5px] border-neutral-200 rounded-[16px] flex flex-col items-center gap-2"
                >
                  <Skeleton className="size-16 rounded-full" />
                  <Skeleton className="h-4 w-[80%] mt-1" />
                  <Skeleton className="h-3 w-[60%]" />
                  <Skeleton className="h-4 w-10 mt-1.5 rounded-[4px]" />
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
            {vendors.map((vendor) => {
              const isSelected = field.value.includes(vendor.id);

              return (
                <FieldLabel
                  key={vendor.id}
                  htmlFor={`zone-checkbox-${vendor.id}`}
                  className={`p-4 md:p-4.25 border-[1.5px]! rounded-[16px]! cursor-pointer transition-colors ${
                    isSelected
                      ? "border-orange-500 bg-orange-50/50 border-primary!"
                      : "border-neutral-200 hover:border-neutral-300"
                  }`}
                >
                  <Field
                    orientation="horizontal"
                    data-invalid={fieldState.invalid}
                    className="p-0!"
                  >
                    <FieldContent className="gap-0.75 min-w-full items-center">
                      <div className="relative size-16 rounded-full bg-amber-100 overflow-hidden">
                        <Image
                          src={(vendor.profileImg || undefined) ?? menuImg}
                          alt={vendor.businessName}
                          className="size-full object-cover"
                          fill
                        />
                      </div>
                      <FieldTitle className="text-sm font-medium leading-[18.2px] text-center">
                        {vendor.businessName}
                      </FieldTitle>
                      <p className="text-sm font-normal">
                        Joined {formatDate3(vendor.createdAt)}
                      </p>

                      <p className="mt-1.75 py-0.5 px-[6.28px] text-[10px] text-primary bg-primary/10 rounded-[4px]">
                        New
                      </p>
                    </FieldContent>

                    <Checkbox
                      id={`zone-checkbox-${vendor.id}`}
                      checked={isSelected}
                      onCheckedChange={(checked) => {
                        // If checked, add to array. If unchecked, remove from array.
                        const vName =
                          vendors.find((v) => v.id === vendor.id)
                            ?.businessName || "";
                        if (checked) {
                          field.onChange([...field.value, vendor.id]);
                          setValue("vendorName", [...vendorNames, vName]);
                        } else {
                          field.onChange(
                            field.value.filter((id) => id !== vendor.id),
                          );

                          setValue(
                            "vendorName",
                            vendorNames.filter((v) => v !== vName),
                          );
                        }
                      }}
                      aria-invalid={fieldState.invalid}
                      className="size-5 border-2 border-neutral-400 sr-only"
                    />
                  </Field>
                </FieldLabel>
              );
            })}
          </div>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </FieldSet>
      )}
    />
  );
};

export default SelectVendors;
