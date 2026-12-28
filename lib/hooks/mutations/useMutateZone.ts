import { zone } from "@/lib/services/zone.service";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

export const useToggleZoneStatus = () => {
  return useMutation({
    mutationFn: zone.toggleZoneStatus,
    onSuccess: (res: any) => {
      toast.success(res.message || "Status updated");
    },
    onError: (res) => {
      toast.error(res.message || "Status update failed");
    },
  });
};

export const useUpdatePriority = () => {
  return useMutation({
    mutationFn: zone.updatePriority,
    onSuccess: (res: any, { priority }) => {
      toast.success(res.message || `Zone priority set to ${priority}`);
    },
    onError: (res) => {
      toast.error(res.message || "Failed to change zone priority");
    },
  });
};

export const useDeleteZone = () => {
  return useMutation({
    mutationFn: zone.deleteZone,
    onSuccess: (res: any) => {
      toast.success(res.message || "Zone deleted");
    },
    onError: (res) => {
      toast.error(res.message || "Failed to delete zone");
    },
  });
};
