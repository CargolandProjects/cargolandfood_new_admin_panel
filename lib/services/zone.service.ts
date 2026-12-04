import { apiCall } from "../api/client";
import { API_ROUTES } from "../api/endpoints";
import { ApiResponse } from "./vendor.service";

// Standard GeoJSON position: [longitude, latitude]
type GeoJsonPosition = [number, number];

export interface Zone {
  id: string;
  zoneName: string;
  zoneType: "LOCAL" | string; // Assuming it could be "REGIONAL", "CITY", etc.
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
}>;

export const zone = {
  async getAllZones() {
    const res = await apiCall<AllZonesRes>(API_ROUTES.zone.getAllZones);
    return res;
  },
};
