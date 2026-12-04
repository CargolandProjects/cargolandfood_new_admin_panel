"use client";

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
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { CreatePushNtfnData } from "./PushNotifications";

const CampaignType = () => {
  const { control } = useFormContext<CreatePushNtfnData>();

  return (
    <div>
      <Controller
        control={control}
        name="campaignTpe"
        render={({ field, fieldState }) => (
          <FieldSet>
            <FieldLegend className="font-bold leading-5.5">Campaign type</FieldLegend>

            <RadioGroup
              name={field.name}
              value={field.value}
              onValueChange={field.onChange}
              className="grid md:grid-cols-2 gap-3 mt-2.5"
            >
              <FieldLabel
                htmlFor="general-campaign"
                className="p-4 md:p-4.25 border-[1.5px]! rounded-[16px]! border-neutral-200 has-data-checked:border-primary dark:has-data-checked:border-primary  cursor-pointer"
              >
                <Field
                  orientation="horizontal"
                  data-invalid={fieldState.invalid}
                  className="p-0!"
                >
                  <FieldContent className="gap-0.75 min-w-full">
                    <FieldTitle className="text-base font-bold">
                      General Campaign
                    </FieldTitle>
                    <FieldDescription className="text-xs font-normal leading-[16.8px]">
                      Send announcements, general promotions or highlight newly
                      joined vendors in a selected zone. Zone-based campaign
                      with optional vendor highlights.
                    </FieldDescription>
                  </FieldContent>
                  <RadioGroupItem
                    aria-invalid={fieldState.invalid}
                    value="GeneralCampaign"
                    id="general-campaign"
                    className="size-5 border-2 border-neutral-400 sr-only"
                  />
                </Field>
              </FieldLabel>

              <FieldLabel
                htmlFor="vendor-menu-promotion"
                className="p-4 md:p-4.25 border-[1.5px]! rounded-[16px]! border-neutral-200 has-data-checked:border-primary dark:has-data-checked:border-primary  cursor-pointer"
              >
                <Field
                  orientation="horizontal"
                  data-invalid={fieldState.invalid}
                  className="p-0!"
                >
                  <FieldContent className="gap-0.75 min-w-full">
                    <FieldTitle className="text-base font-bold">
                      Vendor & Menu Promotion
                    </FieldTitle>
                    <FieldDescription className="text-xs font-normal leading-[16.8px]">
                      Promote a specific vendor and one of their popular food
                      menu items to customers in a selected zone.
                    </FieldDescription>
                  </FieldContent>
                  <RadioGroupItem
                    aria-invalid={fieldState.invalid}
                    value="Vendor/Menu"
                    id="vendor-menu-promotion"
                    className="size-5 border-2 border-neutral-400 sr-only"
                  />
                </Field>
              </FieldLabel>
            </RadioGroup>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </FieldSet>
        )}
      />
    </div>
  );
};

export default CampaignType;
