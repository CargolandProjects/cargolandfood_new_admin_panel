import { useAllZones } from "@/lib/hooks/queries/useZone";
import React from "react";
import { Controller, useFormContext } from "react-hook-form";
import { CreatePushNtfnData } from "./PushNotifications";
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
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Skeleton } from "../ui/skeleton";
import { useVendorMenu } from "@/lib/hooks/queries/useVendor";
import Image from "next/image";
import { menuImg } from "@/assets/images";
import { StatusBadge } from "../vendor/VendorsTable";

const SelectFoodItem = () => {
  const { control, watch } = useFormContext<CreatePushNtfnData>();

  const vId = watch("vendorId")?.[0] ?? "";
  const vName = watch("vendorName")?.[0] ?? "";

  const { data, isLoading, isError } = useVendorMenu(vId);
  const menu = data?.data ?? [];

  return (
    <Controller
      control={control}
      name="menuId"
      render={({ field, fieldState }) => (
        <FieldSet>
          <FieldLegend className="font-bold leading-5.5">
            Select a food item from {vName}
          </FieldLegend>
          <FieldDescription className="leading-5">
            Ranked by completed orders, highest first. Cancelled, failed and
            refunded orders are not counted. Choose exactly one item.{" "}
          </FieldDescription>

          {isLoading && (
            <div className="grid gap-0 mt-2.5 border rounded-md">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className={`p-4 md:p-4.25 flex justify-between items-center ${
                    idx === 0 ? "rounded-t-md" : ""
                  } ${idx === 3 ? "rounded-b-md border-b-0" : "border-b"}`}
                >
                  {/* Left Side: Radio, Index, Image, Text */}
                  <div className="flex items-center">
                    {/* Radio Skeleton */}
                    <Skeleton className="size-5 rounded-full shrink-0" />

                    {/* Index Skeleton */}
                    <Skeleton className="ml-3 h-3 w-4 rounded-sm" />

                    {/* Image & Text Skeleton */}
                    <div className="ml-5 flex gap-3 items-center">
                      <Skeleton className="size-11 rounded-md shrink-0" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-28 rounded-md" />
                        <Skeleton className="h-3 w-16 rounded-md" />
                      </div>
                    </div>
                  </div>

                  {/* Right Side: Price & Badge */}
                  <div className="flex gap-3.5 items-center">
                    <Skeleton className="h-3 w-12 rounded-md" />
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {isError && (
            <p className="text-red-600 italic">
              Failed to fetch menu items
            </p>
          )}

          <RadioGroup
            name={field.name}
            value={field.value}
            onValueChange={field.onChange}
            className="grid gap-0 mt-2.5 border rounded-md"
          >
            {menu.map((item, idx) => (
              <FieldLabel
                key={item.id}
                htmlFor={`menu-radiogroup-${item.id}`}
                className={`${idx === 0 ? "rounded-t-md! rounded-b-none!" : "rounded-none!"} ${idx === menu.length - 1 ? "rounded-b-md! rounded-t-none! border border-b-0!" : "rounded-none! border border-b!"} border-muted p-4 md:p-4.25 has-data-checked:border-transparent dark:has-data-checked:border-primary has-data-checked:bg-[#FEF3EB] dark:has-data-checked:bg-[#FEF3EB] cursor-pointer`}
              >
                <Field
                  orientation="horizontal"
                  data-invalid={fieldState.invalid}
                  className="p-0!"
                >
                  <FieldContent className="flex-row justify-between items-center gap-0.75 min-w-full">
                    <div className="flex items-center">
                      <RadioGroupItem
                        aria-invalid={fieldState.invalid}
                        value={item.id}
                        id={`menu-radiogroup-${item.id}`}
                        className="size-5 border-2 border-neutral-400 data-checked:bg-transparent data-checked:border-primary data-checked:border-[2.5px] [&_span]:!bg-primary [&_span]:!size-2.5 [&_span]:!rounded-full [&_span]:!absolute [&_span]:!top-1/2 [&_span]:!left-1/2 [&_span]:!-translate-x-1/2 [&_span]:!-translate-y-1/2"
                      />
                      <p className="ml-3 text-xs font-normal text-neutral-400">
                        #{idx + 1}
                      </p>
                      <div className="ml-5 flex gap-3 items-center">
                        <div className="relative size-11 border-[1.5px] rounded-md bg-amber-100 overflow-hidden shrink-0 gap-3">
                          <Image
                            src={(item.uploadImageUrl || undefined) ?? menuImg}
                            alt={item.name}
                            className="size-full object-cover"
                            fill
                          />
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-sm font-bold">{item.name}</p>
                          <p className="text-xs font-normal text-neutral-400">
                            {item.category?.name}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-3.5 items-center">
                      <p className="text-xs font-normal">
                        ₦{Number(item.price).toLocaleString()}
                      </p>

                      <StatusBadge
                        active={!item.outOfStock}
                        activeText="Available"
                        inactiveText="Unavailable"
                      />
                    </div>
                  </FieldContent>
                </Field>
              </FieldLabel>
            ))}
          </RadioGroup>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </FieldSet>
      )}
    />
  );
};

export default SelectFoodItem;
