import { zone } from "@/lib/services/zone.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useCreateZone = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: zone.createZone,
    onSuccess: (res: any) => {
      toast.success(res.message || "Zone created successfully");
      queryClient.invalidateQueries({ queryKey: ["allZones"] });
      queryClient.invalidateQueries({ queryKey: ["zones-stats"] });
    },
    onError: (res: any) => {
      toast.error(res?.message || "Failed to create zone");
    },
  });
};

export const useToggleZoneStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: zone.toggleZoneStatus,
    onSuccess: (res: any) => {
      toast.success(res.message || "Status updated");
      queryClient.invalidateQueries({ queryKey: ["allZones"] });
      queryClient.invalidateQueries({ queryKey: ["zones-stats"] });
    },
    onError: (res) => {
      toast.error(res.message || "Status update failed");
    },
  });
};

export const useUpdatePriority = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: zone.updatePriority,
    onSuccess: (res: any, { priority }) => {
      toast.success(res.message || `Zone priority set to ${priority}`);
      queryClient.invalidateQueries({ queryKey: ["allZones"] });
      queryClient.invalidateQueries({ queryKey: ["zones-stats"] });
    },
    onError: (res) => {
      toast.error(res.message || "Failed to change zone priority");
    },
  });
};

export const useDeleteZone = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: zone.deleteZone,
    onSuccess: (res: any) => {
      toast.success(res.message || "Zone deleted");
      queryClient.invalidateQueries({ queryKey: ["allZones"] });
      queryClient.invalidateQueries({ queryKey: ["zones-stats"] });
    },
    onError: (res) => {
      toast.error(res.message || "Failed to delete zone");
    },
  });
};
