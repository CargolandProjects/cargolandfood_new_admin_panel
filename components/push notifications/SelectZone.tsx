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
// import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { CreatePushNtfnData } from "./PushNotifications";
import { useInfiniteZones } from "@/lib/hooks/queries/useZone";
import { Skeleton } from "../ui/skeleton";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";

const SelectZone = () => {
  const { control, watch, setValue } = useFormContext<CreatePushNtfnData>();
  const zoneNames = watch("zoneName") ?? [];

  const {
    data,
    isLoading,
    isSuccess,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteZones(10);

  const zones = data?.data ?? [];

  return (
    <div>
      {/* Single select version */}
      {/* <Controller
        control={control}
        name="zoneId"
        render={({ field, fieldState }) => (
          <FieldSet>
            <FieldLegend className="font-bold leading-5.5">
              Select delivery zone
            </FieldLegend>
            <FieldDescription className="leading-5">
              Customers in these zones receive the notification. You can then
              highlight vendors that recently joined it.
            </FieldDescription>

            {isLoading && (
              <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mt-2.5">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="p-4 md:p-4.25 border-[1.5px] border-neutral-200 rounded-[16px]"
                  >
                    <Skeleton className="h-5 w-3/4 rounded-md" />
                  </div>
                ))}
              </div>
            )}

            {isError && (
              <p className="text-red-600 italic">Failed to fetch zones</p>
            )}

            {isSuccess && zones?.length === 0 && (
              <p className="text-gray-500 italic">No zones found</p>
            )}

            <RadioGroup
              name={field.name}
              value={field.value?.[0] || ""}
              onValueChange={(value) => {
                field.onChange([value]);
                const zName =
                  zones.find((z) => z.id === value)?.zoneName || "";
                setValue("zoneName", zName ? [zName] : []);
              }}
              className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mt-2.5"
            >
              {isSuccess &&
                zones.map((zone) => (
                  <FieldLabel
                    key={zone.id}
                    htmlFor={`zone-radiogroup-${zone.id}`}
                    className="p-4 md:p-4.25 border-[1.5px]! rounded-[16px]! border-neutral-200 has-data-checked:border-primary dark:has-data-checked:border-primary has-data-checked:bg-[#FEF3EB] dark:has-data-checked:bg-[#FEF3EB] cursor-pointer"
                  >
                    <Field
                      orientation="horizontal"
                      data-invalid={fieldState.invalid}
                      className="p-0!"
                    >
                      <FieldContent className="gap-0.75 min-w-full">
                        <FieldTitle className="text-base font-bold">
                          {zone.zoneName}
                        </FieldTitle>
                      </FieldContent>
                      <RadioGroupItem
                        aria-invalid={fieldState.invalid}
                        value={zone.id}
                        id={`zone-radiogroup-${zone.id}`}
                        className="size-5 border-2 border-neutral-400 sr-only"
                      />
                    </Field>
                  </FieldLabel>
                ))}
            </RadioGroup>

            {hasNextPage && (
              <div className="flex justify-center mt-4">
                <Button
                  type="button"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  variant="outline"
                  className="h-fit py-2! px-5 rounded-md"
                >
                  {isFetchingNextPage ? "Loading..." : "Show more"}
                </Button>
              </div>
            )}
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </FieldSet>
        )}
      /> */}

      {/* Multi select version */}
      <Controller
        control={control}
        name="zoneId"
        render={({ field, fieldState }) => (
          <FieldSet>
            <FieldLegend className="font-bold">
              Select delivery zone(s)
            </FieldLegend>
            <FieldDescription className="leading-5">
              Customers in these zones receive the notification. You can then
              highlight vendors that recently joined it.
            </FieldDescription>

            {isLoading && (
              <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mt-2.5">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="p-4 md:p-4.25 border-[1.5px] border-neutral-200 rounded-[16px]"
                  >
                    <Skeleton className="h-5 w-3/4 rounded-md" />
                  </div>
                ))}
              </div>
            )}

            {isError && (
              <p className="text-red-600 italic">Failed to fetch zones</p>
            )}

            {isSuccess && zones?.length === 0 && (
              <p className="text-gray-500 italic">No zones found</p>
            )}

            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mt-2.5">
              {zones.map((zone) => {
                const isSelected = field.value.includes(zone.id);

                return (
                  <FieldLabel
                    key={zone.id}
                    htmlFor={`zone-checkbox-${zone.id}`}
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
                      <FieldContent className="gap-0.75 min-w-full">
                        <FieldTitle className="text-base font-bold">
                          {zone.zoneName}
                        </FieldTitle>
                      </FieldContent>

                      <Checkbox
                        id={`zone-checkbox-${zone.id}`}
                        checked={isSelected}
                        onCheckedChange={(checked) => {
                          const zName = zone.zoneName || "";
                          if (checked) {
                            field.onChange([...field.value, zone.id]);
                            setValue("zoneName", [...zoneNames, zName]);
                          } else {
                            field.onChange(
                              field.value.filter((id) => id !== zone.id),
                            );
                            setValue(
                              "zoneName",
                              zoneNames.filter((n) => n !== zName),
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

            {hasNextPage && (
              <div className="flex justify-center mt-4">
                <Button
                  type="button"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  variant="outline"
                  className="h-fit py-2! px-5 rounded-md"
                >
                  {isFetchingNextPage ? "Loading..." : "Show more"}
                </Button>
              </div>
            )}
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </FieldSet>
        )}
      />
    </div>
  );
};

export default SelectZone;
