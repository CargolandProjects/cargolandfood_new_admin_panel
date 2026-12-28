"use client";

import { CheckCircle2, MapPin } from "lucide-react";
import {
  GoogleMap,
  Marker,
  Polygon,
  Polyline,
  useJsApiLoader,
} from "@react-google-maps/api";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { ZONE_TYPES, ZONE_TYPE_COLORS } from "@/lib/data/locations";
import type { LatLng } from "@/lib/utils/geocoding";
import type { ZoneType } from "@/lib/services/zone.service";

const mapContainerStyle = { width: "100%", height: "100%" };
const defaultCenter = { lat: 6.4735, lng: 3.6318 };

interface ZoneMapSectionProps {
  mapRenderKey: number;
  mapRef: React.MutableRefObject<google.maps.Map | null>;
  polygonRef: React.MutableRefObject<google.maps.Polygon | null>;
  onPolygonLoad: (polygon: google.maps.Polygon) => void;
  onMapLoad: (map: google.maps.Map) => void;
  onMapClick: (event: google.maps.MapMouseEvent) => void;
  polygonPath: { lat: number; lng: number }[];
  zoneType: ZoneType;
  searchedPoint: LatLng | null;
  searchQuery: string;
  isDrawing: boolean;
  isPending: boolean;
  onStartDrawing: () => void;
  onFinishDrawing: () => void;
  polygonError?: any;
}

export default function ZoneMapSection({
  mapRenderKey,
  mapRef,
  onPolygonLoad,
  onMapLoad,
  onMapClick,
  polygonPath,
  zoneType,
  searchedPoint,
  searchQuery,
  isDrawing,
  isPending,
  onStartDrawing,
  onFinishDrawing,
  polygonError,
}: ZoneMapSectionProps) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
  });

  const maps = typeof window !== "undefined" ? window.google?.maps : undefined;
  const mapsReady = Boolean(maps);

  const polygonColor = ZONE_TYPE_COLORS[zoneType] || ZONE_TYPE_COLORS.CITY;

  if (loadError) {
    return (
      <div className="p-8 font-bold text-red-500">
        Error loading maps. Check your API key.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-[14px] font-bold text-gray-900 uppercase tracking-wider">
          Draw Zone on Map
        </h2>
        <p className="mt-1 text-sm text-gray-400">
          Use the polygon tool at the top of the map to draw your area.
        </p>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#D1FAE5] bg-[#F6FEF9] p-5">
          <h3 className="mb-3 text-sm font-bold uppercase text-[#065F46]">
            Drawing Instructions
          </h3>
          <ul className="list-decimal space-y-2 pl-5 text-sm leading-tight text-[#065F46]">
            <li>
              Click <b>Start drawing</b> below the map
            </li>
            <li>Click points on the map to create your boundary</li>
            <li>
              Click <b>Finish drawing</b> once you have at least 3 points
            </li>
            <li>Drag the white points to refine the polygon</li>
          </ul>
        </div>

        <div
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-all ${
            polygonPath.length >= 3
              ? "border-green-200 bg-green-50"
              : "border-gray-100 bg-gray-50/50"
          }`}
        >
          <div
            className={`mb-3 rounded-full p-2 ${
              polygonPath.length >= 3 ? "bg-green-100" : "bg-orange-50"
            }`}
          >
            {polygonPath.length >= 3 ? (
              <CheckCircle2 className="size-5 text-green-600" />
            ) : (
              <MapPin className="size-5 text-orange-500" />
            )}
          </div>
          <h4 className="text-sm font-bold uppercase tracking-tight text-gray-800">
            {polygonPath.length >= 3 ? "Zone Defined" : "Polygon Status"}
          </h4>
          <p className="mt-1 text-sm text-gray-400">
            {polygonPath.length > 0
              ? `${polygonPath.length} points captured`
              : "Start drawing on the map"}
          </p>
        </div>
      </div>

      {/* Interactive Map */}
      <div className="relative mb-8 h-[500px] w-full overflow-hidden rounded-xl border border-gray-200 bg-gray-100 shadow-inner">
        {isLoaded ? (
          <GoogleMap
            key={mapRenderKey}
            mapContainerStyle={mapContainerStyle}
            center={searchedPoint || defaultCenter}
            zoom={searchedPoint ? 14 : 13}
            onLoad={onMapLoad}
            onClick={onMapClick}
            options={{
              disableDefaultUI: false,
              mapTypeControl: true,
              streetViewControl: false,
            }}
          >
            {polygonPath.length > 1 && (
              <Polyline
                path={polygonPath}
                options={{
                  strokeColor: polygonColor.stroke,
                  strokeOpacity: 0.9,
                  strokeWeight: 2,
                  clickable: false,
                  zIndex: 2,
                }}
              />
            )}

            {polygonPath.length > 0 && (
              <Polygon
                path={polygonPath}
                onLoad={onPolygonLoad}
                options={{
                  fillColor: polygonColor.fill,
                  fillOpacity: 0.35,
                  strokeColor: polygonColor.stroke,
                  strokeWeight: 2,
                  clickable: true,
                  editable: !isDrawing,
                  zIndex: 1,
                }}
              />
            )}

            {polygonPath.map((point, index) => (
              <Marker
                key={`draw-point-${index}-${point.lat}-${point.lng}`}
                position={point}
                label={{
                  text: String(index + 1),
                  color: "#ffffff",
                  fontSize: "10px",
                  fontWeight: "700",
                }}
                icon={{
                  path: window.google.maps.SymbolPath.CIRCLE,
                  scale: 9,
                  fillColor: index === 0 ? "#f97316" : "#111827",
                  fillOpacity: 1,
                  strokeColor: "#ffffff",
                  strokeWeight: 2,
                }}
                clickable={false}
                zIndex={3}
              />
            ))}

            {searchedPoint && (
              <Marker position={searchedPoint} title={searchQuery} />
            )}
          </GoogleMap>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2">
            <div className="size-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
            <p className="text-sm font-medium text-gray-400">
              Initializing Maps...
            </p>
          </div>
        )}
      </div>

      <div className="mb-4 flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onStartDrawing}
          disabled={!mapsReady || isPending}
          className="gap-2 border-orange-200 bg-orange-50 text-orange-600 hover:bg-orange-100"
        >
          Start drawing
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onFinishDrawing}
          disabled={!isDrawing || isPending}
          className="gap-2"
        >
          Finish drawing
        </Button>
        <p className="text-sm text-gray-500">
          {isDrawing
            ? "Drawing mode on: click map to add points."
            : "Drawing mode off."}
        </p>
      </div>

      {polygonError && (
        <FieldError
          errors={[polygonError]}
          className="mb-4 text-sm text-red-600"
        />
      )}

      {/* Legend */}
      <div className="w-fit min-w-[280px] rounded-xl border border-gray-100 bg-white p-5">
        <p className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-800">
          Zone Types on Maps
        </p>
        <div className="space-y-3">
          {ZONE_TYPES.map((zone) => (
            <div key={zone.value} className="flex items-center gap-3">
              <div
                className="h-7 w-12 rounded border"
                style={{
                  backgroundColor: ZONE_TYPE_COLORS[zone.value].light,
                  borderColor: ZONE_TYPE_COLORS[zone.value].light,
                }}
              />
              <span className="text-sm font-medium text-gray-600">
                {zone.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
