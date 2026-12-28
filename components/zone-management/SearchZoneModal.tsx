"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader, Search } from "lucide-react";
import {
  GoogleMap,
  Marker,
  Polygon,
  useJsApiLoader,
} from "@react-google-maps/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { geocodeAddress, type LatLng } from "@/lib/utils/geocoding";
import { ZONE_TYPE_COLORS } from "@/lib/data/locations";
import type { Zone } from "@/lib/services/zone.service";
import { Separator } from "../ui/separator";

interface SearchZoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  zones: Zone[];
}

const mapContainerStyle = { width: "100%", height: "100%" };
const defaultCenter = { lat: 6.4735, lng: 3.6318 };

function isPointInRing(point: LatLng, ring: [number, number][]) {
  // GeoJSON ring coordinates are [lng, lat]
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];

    const intersect =
      yi > point.lat !== yj > point.lat &&
      point.lng < ((xj - xi) * (point.lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function findZonesContainingPoint(point: LatLng, zones: Zone[]): Zone[] {
  return zones.filter((zone) => {
    const ring = zone.polygonGeoJson?.coordinates?.[0];
    if (!ring || ring.length < 3) return false;
    return isPointInRing(point, ring);
  });
}

export default function SearchZoneModal({
  isOpen,
  onClose,
  zones,
}: SearchZoneModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [foundZones, setFoundZones] = useState<Zone[]>([]);
  const [searchedPoint, setSearchedPoint] = useState<LatLng | null>(null);
  const mapRef = useRef<google.maps.Map | null>(null);

  const { isLoaded, loadError } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
  });

  useEffect(() => {
    if (!isOpen) {
      setSearchQuery("");
      setSearchError(null);
      setFoundZones([]);
      setSearchedPoint(null);
    }
  }, [isOpen]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchError("Please enter a location");
      return;
    }

    try {
      setSearching(true);
      setSearchError(null);
      setFoundZones([]);

      const point = await geocodeAddress(searchQuery);

      if (!point) {
        setSearchError("Location not found. Please try another search.");
        return;
      }

      setSearchedPoint(point);

      const matchingZones = findZonesContainingPoint(point, zones);

      if (matchingZones.length === 0) {
        setSearchError("No zones found for this location");
      } else {
        setFoundZones(matchingZones);
      }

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

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="md:max-w-[881px]! max-h-[90vh] overflow-y-auto hide-scrollbar p-0 gap-0">
        <DialogHeader className="mt-6 px-6">
          <DialogTitle className="text-xl font-bold text-gray-900">
            Search Zones
          </DialogTitle>
          <DialogDescription className="sr-only">
            Search for an address to find matching delivery zones.
          </DialogDescription>
        </DialogHeader>

        <Separator className="my-6" />

        <div className="space-y-6 px-6">
          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <label className="mb-2 block text-[13px] font-medium text-gray-600">
                Search Location
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-400" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="e.g., Lekki Phase 1, Victoria Island, Ikoyi..."
                    className="h-11 pl-12"
                    disabled={searching}
                  />
                </div>
                <Button
                  type="submit"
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
            </div>

            {searchError && (
              <div className="flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
                <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-600" />
                <p className="text-sm text-red-700">{searchError}</p>
              </div>
            )}

            {foundZones.length > 0 && (
              <div className="flex gap-3 rounded-lg border border-green-200 bg-green-50 p-4">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-green-600" />
                <div>
                  <p className="text-sm font-semibold text-green-700">
                    Found {foundZones.length} zone
                    {foundZones.length !== 1 ? "s" : ""}
                  </p>
                  <p className="mt-1 text-sm text-green-600">
                    {foundZones.map((z) => z.zoneName).join(", ")}
                  </p>
                </div>
              </div>
            )}
          </form>

          {isLoaded && !loadError && (
            <div className="space-y-4">
              <div className="relative h-[400px] w-full overflow-hidden rounded-xl border border-gray-200 bg-gray-100 shadow-inner">
                <GoogleMap
                  mapContainerStyle={mapContainerStyle}
                  center={searchedPoint || defaultCenter}
                  zoom={searchedPoint ? 14 : 13}
                  onLoad={(map) => {
                    mapRef.current = map;
                  }}
                  options={{
                    disableDefaultUI: false,
                    mapTypeControl: true,
                    streetViewControl: false,
                  }}
                >
                  {zones.map((zone) => {
                    const ring = zone.polygonGeoJson?.coordinates?.[0];
                    if (!ring || ring.length < 3) return null;

                    const paths = ring.map(([lng, lat]) => ({ lat, lng }));
                    const colors =
                      ZONE_TYPE_COLORS[zone.zoneType] || ZONE_TYPE_COLORS.CITY;
                    const isFound = foundZones.some((z) => z.id === zone.id);

                    return (
                      <Polygon
                        key={zone.id}
                        paths={paths}
                        options={{
                          fillColor: colors.fill,
                          fillOpacity: isFound ? 0.6 : 0.2,
                          strokeColor: colors.stroke,
                          strokeWeight: isFound ? 3 : 1.5,
                          clickable: true,
                          zIndex: isFound ? 10 : 1,
                        }}
                      />
                    );
                  })}

                  {searchedPoint && (
                    <Marker position={searchedPoint} title={searchQuery} />
                  )}
                </GoogleMap>
              </div>

              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {[
                  { type: "CITY", label: "City" },
                  { type: "LOCAL", label: "Local" },
                  { type: "EXPRESS", label: "Express" },
                  { type: "PROMO", label: "Promo" },
                ].map((item) => {
                  const colors = ZONE_TYPE_COLORS[item.type];
                  return (
                    <div key={item.type} className="flex items-center gap-2">
                      <div
                        className="size-4 rounded border"
                        style={{
                          backgroundColor: colors.fill,
                          borderColor: colors.stroke,
                        }}
                      />
                      <span className="text-[11px] text-gray-600">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {foundZones.length > 0 && (
            <div className="space-y-3 border-t border-gray-200 pt-6">
              <h3 className="text-sm font-semibold text-gray-900">
                Matching Zones
              </h3>
              {foundZones.map((zone) => {
                const colors =
                  ZONE_TYPE_COLORS[zone.zoneType] || ZONE_TYPE_COLORS.CITY;
                return (
                  <div
                    key={zone.id}
                    className="rounded-lg border border-gray-200 p-4 transition-all hover:border-orange-300 hover:bg-orange-50"
                  >
                    <h4 className="text-sm font-semibold text-gray-900">
                      {zone.zoneName}
                    </h4>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <span
                        className="rounded-full px-3 py-1 text-[11px] font-semibold text-white"
                        style={{ backgroundColor: colors.fill }}
                      >
                        {zone.zoneType}
                      </span>
                      <span className="text-[11px] text-gray-500">
                        Priority: {zone.priority}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          zone.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        {zone.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <Separator className="my-6" />

        <div className="flex justify-end px-6 mb-6">
          <Button variant="outline" onClick={onClose} className="h-auto! px-5.5 py-2.5">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
