import { zone } from "@/lib/services/zone.service"
import { useQuery } from "@tanstack/react-query"

export const useAllZones = () => {
    return useQuery({
        queryKey: ["allZones"],
        queryFn: zone.getAllZones,
        select: (res) => res.data.data
    })
}