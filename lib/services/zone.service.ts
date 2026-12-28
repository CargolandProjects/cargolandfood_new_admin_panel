import { CreateZoneData } from "@/app/(dashboard)/zone-management/create/page";
import { apiCall } from "../api/client";
import { API_ROUTES } from "../api/endpoints";
import { ApiResponse } from "./vendor.service";

// Standard GeoJSON position: [longitude, latitude]
type GeoJsonPosition = [number, number];
export type ZoneType = "CITY" | "LOCAL" | "EXPRESS" | "PROMO";
export type ZoneStatus = "ACTIVE" | "INACTIVE";
export type ZonePriority = "LOW" | "MEDIUM" | "HIGH" | "HIGHEST";

interface ZoneStats {
  totalZones: number;
  activeZones: number;
  highPriorityZones: number;
  lowPriorityZones: number;
}

export interface Zone {
  id: string;
  zoneName: string;
  zoneType: ZoneType;
  priority: number;
  polygonGeoJson: {
    type: "Polygon";
    // Array of Linear Rings: [ [ [lon, lat], [lon, lat] ] ]
    coordinates: GeoJsonPosition[][];
  };
  isActive: boolean;
  country: string;
  state: string;
  city: string;
  baseDeliveryFee: number;
  deliveryFeePerKm: number;
  averageEtaMinutes: number;
}

type AllZonesRes = ApiResponse<{
  status: string;
  message: string;
  data: Zone[];
  meta: {
    totalItems: number;
    itemCount: number;
    itemsPerPage: number;
    totalPages: number;
    currentPage: number;
  };
}>;

type ZonesStatsRes = ApiResponse<{
  status: string;
  message: string;
  data: ZoneStats;
}>;

export const zone = {
  async getZoneStats() {
    const res = await apiCall<ZonesStatsRes>(API_ROUTES.zone.zonesStats);
    return res;
  },

  async getAllZones({
    page,
    limit,
    search,
    status,
    zoneType,
    priority,
  }: {
    page: number;
    limit: number;
    search?: string;
    status?: ZoneStatus;
    zoneType?: ZoneType;
    priority?: ZonePriority;
  }) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (search) params.append("search", search);
    if (status) params.append("status", status);
    if (zoneType) params.append("zoneType", zoneType);
    if (priority) params.append("priority", priority);

    const res = await apiCall<AllZonesRes>(
      `${API_ROUTES.zone.getAllZones}?${params.toString()}`,
    );
    return res;
  },

  async createZone(data: CreateZoneData) {
    const res = await apiCall(API_ROUTES.zone.createZone, {
      method: "POST",
      body: JSON.stringify(data),
    });
    return res;
  },

  async toggleZoneStatus(zoneId: string) {
    const res = await apiCall(API_ROUTES.zone.toggleZone(zoneId), {
      method: "PATCH",
    });
    return res;
  },

  async updatePriority({
    zoneId,
    priority,
  }: {
    zoneId: string;
    priority: { priority: ZonePriority };
  }) {
    const res = await apiCall(API_ROUTES.zone.updatePriority(zoneId), {
      method: "PATCH",
      body: JSON.stringify(priority),
    });
    return res;
  },

  async deleteZone(zoneId: string) {
    const res = await apiCall(API_ROUTES.zone.deleteZone(zoneId), {
      method: "DELETE",
    });
    return res;
  },
};
