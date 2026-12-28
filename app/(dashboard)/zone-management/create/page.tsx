"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import ZoneMapSection from "@/components/zone-management/ZoneMapSection";
import { geocodeAddress, type LatLng } from "@/lib/utils/geocoding";
import { useCreateZone } from "@/lib/hooks/mutations/useMutateZone";
import type { ZoneType } from "@/lib/services/zone.service";
import z from "zod";
import CreateZoneForm from "@/components/zone-management/CreateZoneForm";

export const ZONE_TYPE_VALUES = ["CITY", "LOCAL", "EXPRESS", "PROMO"] as const;
export const ZONE_PRIORITY_VALUES = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "HIGHEST",
] as const;

export const createZoneSchema = z.object({
  country: z.string().min(1, "Country is required"),
  state: z.string().min(1, "State is required"),
  city: z.string().min(1, "City is required"),
  zoneType: z.enum(ZONE_TYPE_VALUES, {
    message: "Zone type is required",
  }),
  zoneName: z.string().min(2, "Zone name is required"),
  priority: z.number().min(1).max(4),
  isActive: z.boolean(),
  baseDeliveryFee: z.number().min(0, "Base delivery fee is required"),
  deliveryFeePerKm: z.number().min(0, "Delivery fee per km is required"),
  averageEtaMinutes: z.number().min(1, "Average ETA is required"),
  polygon: z
    .array(
      z.object({
        lat: z.number(),
        lng: z.number(),
      }),
    )
    .min(3, "Please draw a zone polygon with at least 3 points"),
  metadata: z
    .object({
      requires_express_riders: z.boolean().optional(),
      max_active_orders: z.number().optional(),
      description: z.string().optional(),
      status: z.string().optional(),
      priorityLabel: z.enum(ZONE_PRIORITY_VALUES).optional(),
    })
    .optional(),
});

export type CreateZoneData = z.infer<typeof createZoneSchema>;

export const PRIORITY_OPTIONS: { value: number; label: string }[] = [
  { value: 1, label: "Low" },
  { value: 2, label: "Medium" },
  { value: 3, label: "High" },
  { value: 4, label: "Highest" },
];

const defaultCenter = { lat: 6.4735, lng: 3.6318 };

export default function CreateZonePageContent() {
  const router = useRouter();
  const { mutate: createZone, isPending } = useCreateZone();

  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchedPoint, setSearchedPoint] = useState<LatLng | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [mapRenderKey, setMapRenderKey] = useState(0);

  const polygonRef = useRef<google.maps.Polygon | null>(null);
  const polygonListenersRef = useRef<google.maps.MapsEventListener[]>([]);
  const mapRef = useRef<google.maps.Map | null>(null);

  const methods = useForm<CreateZoneData>({
    resolver: zodResolver(createZoneSchema),
    defaultValues: {
      country: "Nigeria",
      state: "",
      city: "",
      zoneType: "CITY",
      zoneName: "",
      priority: 1,
      isActive: true,
      baseDeliveryFee: 200,
      deliveryFeePerKm: 50,
      averageEtaMinutes: 35,
      polygon: [],
      metadata: {
        requires_express_riders: false,
        max_active_orders: undefined,
        description: "",
        status: "ACTIVE",
        priorityLabel: undefined,
      },
    },
  });

  const {
    handleSubmit,
    watch,
    setValue,
    getValues,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = methods;

  const zoneType = watch("zoneType") as ZoneType;
  const polygonPath = watch("polygon") || [];

  const maps = typeof window !== "undefined" ? window.google?.maps : undefined;

  // Search location (no form submission)
  const handleLocationSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchError("Please enter a location");
      return;
    }

    try {
      setSearching(true);
      setSearchError(null);

      const point = await geocodeAddress(searchQuery);

      if (!point) {
        setSearchError("Location not found. Please try another search.");
        return;
      }

      setSearchedPoint(point);

      if (mapRef.current) {
        mapRef.current.panTo(point);
        mapRef.current.setZoom(14);
      }
    } catch (err) {
      setSearchError("Search failed. Please try again.");
      console.error(err);
    } finally {
      setSearching(false);
    }
  };

  // Keep polygon coordinates synced while editing vertices
  const onPolygonLoad = useCallback(
    (polygon: google.maps.Polygon) => {
      polygonListenersRef.current.forEach((listener) => listener.remove());
      polygonListenersRef.current = [];
      polygonRef.current = polygon;

      const updatePath = () => {
        const path = polygon
          .getPath()
          .getArray()
          .map((latLng) => ({
            lat: latLng.lat(),
            lng: latLng.lng(),
          }));
        setValue("polygon", path, { shouldValidate: true });
      };

      updatePath();
      polygon.setEditable(true);

      const addListener = maps?.event?.addListener;
      if (addListener) {
        polygonListenersRef.current.push(
          addListener(polygon.getPath(), "set_at", updatePath),
          addListener(polygon.getPath(), "insert_at", updatePath),
          addListener(polygon.getPath(), "remove_at", updatePath),
        );
      }
    },
    [maps, setValue],
  );

  const handleMapClick = useCallback(
    (event: google.maps.MapMouseEvent) => {
      if (!isDrawing) return;
      const latLng = event.latLng;
      if (!latLng) return;

      clearErrors("polygon");
      const current = getValues("polygon") || [];
      const next = [...current, { lat: latLng.lat(), lng: latLng.lng() }];
      setValue("polygon", next, { shouldValidate: next.length >= 3 });
    },
    [isDrawing, clearErrors, getValues, setValue],
  );

  const handleStartDrawing = () => {
    if (polygonRef.current) {
      polygonRef.current.setMap(null);
      polygonRef.current = null;
    }
    clearErrors("polygon");
    setValue("polygon", [], { shouldValidate: false });
    setIsDrawing(true);
  };

  const handleFinishDrawing = () => {
    const current = getValues("polygon") || [];
    if (current.length < 3) {
      setError("polygon", {
        type: "manual",
        message: "Please add at least 3 points before finishing.",
      });
      return;
    }
    setIsDrawing(false);
    setValue("polygon", current, { shouldValidate: true });
  };

  const handleReset = () => {
    polygonListenersRef.current.forEach((listener) => listener.remove());
    polygonListenersRef.current = [];

    if (polygonRef.current) {
      polygonRef.current.setMap(null);
      polygonRef.current = null;
    }

    setIsDrawing(false);
    setSearchedPoint(null);
    setSearchQuery("");
    setSearchError(null);

    reset();

    if (mapRef.current) {
      mapRef.current.panTo(defaultCenter);
      mapRef.current.setZoom(13);
    }

    setMapRenderKey((prev) => prev + 1);
  };

  const onSubmit = (data: CreateZoneData) => {
    const rawMeta = data.metadata;
    const hasMetaValues = Boolean(
      rawMeta &&
      (rawMeta.description?.trim() ||
        rawMeta.max_active_orders !== undefined ||
        rawMeta.requires_express_riders),
    );

    const payload = {
      zoneName: data.zoneName,
      zoneType: data.zoneType,
      priority: data.priority,
      polygon: data.polygon,
      isActive: data.isActive,
      country: data.country,
      state: data.state,
      city: data.city,
      baseDeliveryFee: data.baseDeliveryFee,
      deliveryFeePerKm: data.deliveryFeePerKm,
      averageEtaMinutes: data.averageEtaMinutes,
      ...(hasMetaValues && rawMeta
        ? {
            metadata: {
              ...(rawMeta.requires_express_riders !== undefined && {
                requires_express_riders: rawMeta.requires_express_riders,
              }),
              ...(rawMeta.max_active_orders !== undefined && {
                max_active_orders: rawMeta.max_active_orders,
              }),
              ...(rawMeta.description?.trim() && {
                description: rawMeta.description.trim(),
              }),
              ...(rawMeta.status && { status: rawMeta.status }),
              ...(rawMeta.priorityLabel && {
                priorityLabel: rawMeta.priorityLabel,
              }),
            },
          }
        : {}),
    };

    createZone(payload, {
      onSuccess: () => {
        router.push("/zone-management");
      },
    });
  };

  return (
    <FormProvider {...methods}>
      <div className="mx-auto max-w-275 pb-10">
        {/* Top bar */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Button
              variant="outline"
              onClick={() => router.back()}
              className="p-2 gap-1 border-gray-200 text-neutral-500 text-xs rounded-md"
            >
              <ArrowLeft className="size-4" />
              Back
            </Button>
            <h1 className="text-base font-bold">Create New Zone</h1>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <CreateZoneForm
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            searching={searching}
            searchError={searchError}
            searchedPoint={searchedPoint}
            onLocationSearch={handleLocationSearch}
          />

          <ZoneMapSection
            mapRenderKey={mapRenderKey}
            mapRef={mapRef}
            polygonRef={polygonRef}
            onPolygonLoad={onPolygonLoad}
            onMapLoad={(map) => {
              mapRef.current = map;
            }}
            onMapClick={handleMapClick}
            polygonPath={polygonPath}
            zoneType={zoneType}
            searchedPoint={searchedPoint}
            searchQuery={searchQuery}
            isDrawing={isDrawing}
            isPending={isPending}
            onStartDrawing={handleStartDrawing}
            onFinishDrawing={handleFinishDrawing}
            polygonError={errors.polygon}
          />

          {/* Footer Buttons */}
          <div className="flex gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              disabled={isPending}
              className="h-auto rounded-xl px-10 py-3 text-sm font-bold"
            >
              Reset Map
            </Button>
            <Button
              type="submit"
              disabled={isPending || polygonPath.length < 3}
              className="h-auto rounded-xl bg-[#FFEBE1] px-10 py-3 text-sm font-bold text-[#F16622] hover:bg-[#F16622] hover:text-white disabled:opacity-50"
            >
              {isPending ? "Creating..." : "Submit Zone"}
            </Button>
          </div>
        </form>
      </div>
    </FormProvider>
  );
}
