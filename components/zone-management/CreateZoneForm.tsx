"use client";

import { useMemo } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { AlertCircle, CheckCircle2, Loader, Search } from "lucide-react";

import {
  Field,
  FieldDescription,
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
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

import { CITIES, COUNTRIES, STATES, ZONE_TYPES } from "@/lib/data/locations";
import type { LatLng } from "@/lib/utils/geocoding";
import {
  CreateZoneData,
  PRIORITY_OPTIONS,
  ZONE_PRIORITY_VALUES,
} from "@/app/(dashboard)/zone-management/create/page";

interface CreateZoneFormProps {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  searching: boolean;
  searchError: string | null;
  searchedPoint: LatLng | null;
  onLocationSearch: () => void;
}

const formatPriorityWord = (value: string) =>
  value.charAt(0) + value.slice(1).toLowerCase();

export default function CreateZoneForm({
  searchQuery,
  setSearchQuery,
  searching,
  searchError,
  searchedPoint,
  onLocationSearch,
}: CreateZoneFormProps) {
  const { control, watch, setValue } = useFormContext<CreateZoneData>();

  const state = watch("state");
  const isActive = watch("isActive");

  const availableCities = useMemo(
    () => (state ? CITIES[state] || [] : []),
    [state],
  );

  return (
    <>
      {/* 1. Geographic Context */}
      <FieldSet className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-sm! font-bold text-gray-900 uppercase tracking-wider mb-4">
          Geographic Context
        </h3>

        <FieldGroup className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Controller
            control={control}
            name="country"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="field">
                <FieldLabel className="form-label text-sm">Country</FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="form-input">
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent>
                    {COUNTRIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="state"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="field">
                <FieldLabel className="form-label text-sm">State</FieldLabel>
                <Select
                  value={field.value}
                  onValueChange={(val) => {
                    field.onChange(val);
                    setValue("city", "", { shouldValidate: true });
                  }}
                >
                  <SelectTrigger className="form-input">
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="city"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="field">
                <FieldLabel className="form-label text-sm">City</FieldLabel>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={!state}
                >
                  <SelectTrigger className="form-input">
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCities.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="zoneType"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="field">
                <FieldLabel className="form-label text-sm">
                  Zone type
                </FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="form-input">
                    <SelectValue placeholder="Select zone type" />
                  </SelectTrigger>
                  <SelectContent>
                    {ZONE_TYPES.map((z) => (
                      <SelectItem key={z.value} value={z.value}>
                        {z.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </FieldGroup>

        <div className="mt-6 flex gap-3 p-3 bg-white rounded-lg border border-orange-100 items-start">
          <div className="p-1 bg-orange-50 rounded">
            <AlertCircle className="size-4 text-orange-500 shrink-0" />
          </div>
          <p className="text-[14px] text-gray-500 leading-relaxed">
            <span className="font-bold text-gray-800">Important</span>
            <br />
            Country, State, and City are metadata for context only. They
            don&apos;t define delivery logic—Zone Type does that.
          </p>
        </div>
      </FieldSet>

      {/* 2. Zone Details & Pricing */}
      <FieldSet className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-sm! font-bold text-gray-900 uppercase tracking-wider mb-4">
          Zone Details
        </h3>

        <FieldGroup className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Controller
            control={control}
            name="zoneName"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="field">
                <FieldLabel className="form-label text-sm">
                  Zone name
                </FieldLabel>
                <FieldDescription className="text-sm text-gray-400">
                  Choose a descriptive name
                </FieldDescription>
                <Input
                  {...field}
                  placeholder="e.g., Lagos Mainland Coverage"
                  className="form-input"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="priority"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="field">
                <FieldLabel className="form-label text-sm">Priority</FieldLabel>

                {/* Invisible spacer matching Zone name description */}
                <FieldDescription
                  className="text-sm text-transparent select-none"
                  aria-hidden="true"
                >
                  Spacer
                </FieldDescription>

                <Select
                  value={String(field.value)}
                  onValueChange={(v) => field.onChange(Number(v))}
                >
                  <SelectTrigger className="form-input">
                    {/* Dropdown shows words, selected value displays backend number */}
                    <SelectValue placeholder="Select priority">
                      {field.value ? String(field.value) : "Select priority"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITY_OPTIONS.map((p) => (
                      <SelectItem key={p.value} value={String(p.value)}>
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="baseDeliveryFee"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="field">
                <FieldLabel className="form-label text-sm">
                  Base delivery fee (₦)
                </FieldLabel>
                <Input
                  type="number"
                  value={field.value ?? ""}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value === "" ? 0 : Number(e.target.value),
                    )
                  }
                  placeholder="200"
                  className="form-input"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="deliveryFeePerKm"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="field">
                <FieldLabel className="form-label text-sm">
                  Delivery fee per km (₦)
                </FieldLabel>
                <Input
                  type="number"
                  value={field.value ?? ""}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value === "" ? 0 : Number(e.target.value),
                    )
                  }
                  placeholder="50"
                  className="form-input"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="averageEtaMinutes"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="field">
                <FieldLabel className="form-label text-sm">
                  Average ETA (minutes)
                </FieldLabel>
                <Input
                  type="number"
                  value={field.value ?? ""}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value === "" ? 0 : Number(e.target.value),
                    )
                  }
                  placeholder="35"
                  className="form-input"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="isActive"
            render={({ field }) => (
              <Field className="field">
                <FieldLabel className="form-label text-sm">
                  Zone status
                </FieldLabel>
                <div className="flex items-center gap-3 h-10">
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className="data-checked:bg-green-400"
                  />
                  <span className="text-sm text-gray-600">
                    {isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              </Field>
            )}
          />
        </FieldGroup>
      </FieldSet>

      {/* 3. Optional Metadata */}
      <FieldSet className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-sm! font-bold text-gray-900 uppercase tracking-wider mb-4">
          Additional Metadata (Optional)
        </h3>

        <FieldGroup className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Controller
            control={control}
            name="metadata.description"
            render={({ field }) => (
              <Field className="field">
                <FieldLabel className="form-label text-sm">
                  Description
                </FieldLabel>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  placeholder="Covers the Lagos mainland area"
                  className="form-input"
                />
              </Field>
            )}
          />

          <Controller
            control={control}
            name="metadata.max_active_orders"
            render={({ field }) => (
              <Field className="field">
                <FieldLabel className="form-label text-sm">
                  Max active orders
                </FieldLabel>
                <Input
                  type="number"
                  value={field.value ?? ""}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value),
                    )
                  }
                  placeholder="3"
                  className="form-input"
                />
              </Field>
            )}
          />

          <Controller
            control={control}
            name="metadata.requires_express_riders"
            render={({ field }) => (
              <Field className="field">
                <FieldLabel className="form-label text-sm">
                  Requires express riders
                </FieldLabel>
                <div className="flex items-center gap-3 h-10">
                  <Switch
                    checked={Boolean(field.value)}
                    onCheckedChange={field.onChange}
                    className="data-checked:bg-green-400"
                  />
                  <span className="text-sm text-gray-600">
                    {field.value ? "Yes" : "No"}
                  </span>
                </div>
              </Field>
            )}
          />

          <Controller
            control={control}
            name="metadata.priorityLabel"
            render={({ field }) => (
              <Field className="field">
                <FieldLabel className="form-label text-sm">
                  Priority label
                </FieldLabel>
                <Select
                  value={field.value ?? ""}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className="form-input">
                    {/* Dropdown shows words, selected value displays enum */}
                    <SelectValue placeholder="Select label">
                      {field.value ? field.value : "Select label"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {ZONE_PRIORITY_VALUES.map((p) => (
                      <SelectItem key={p} value={p}>
                        {formatPriorityWord(p)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
          />
        </FieldGroup>
      </FieldSet>

      {/* 4. Search Location */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h2 className="text-[14px] font-bold text-gray-900 mb-4 uppercase tracking-wider">
          Search Location
        </h2>
        <div className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    onLocationSearch();
                  }
                }}
                placeholder="e.g., Lekki Phase 1, Victoria Island, Ikoyi..."
                className="h-11 pl-12"
                disabled={searching}
              />
            </div>
            <Button
              type="button"
              onClick={onLocationSearch}
              disabled={searching}
              className="h-11 gap-2 bg-orange-100 px-6 text-orange-600 hover:bg-orange-200"
            >
              {searching ? (
                <>
                  <Loader className="size-4 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="size-4" />
                  Search
                </>
              )}
            </Button>
          </div>

          {searchError && (
            <div className="flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-600" />
              <p className="text-sm text-red-700">{searchError}</p>
            </div>
          )}

          {searchedPoint && (
            <div className="flex gap-3 rounded-lg border border-green-200 bg-green-50 p-4">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-green-600" />
              <div>
                <p className="text-sm font-semibold text-green-700">
                  Location found
                </p>
                <p className="mt-1 text-sm text-green-600">{searchQuery}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
