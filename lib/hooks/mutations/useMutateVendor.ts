import { vendor } from "@/lib/services/vendor.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useRegisterVendor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: vendor.registerVendor,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["pending-vendors-list"] });
      toast.success(res.message);
    },
    onError: (res) => {
      toast.error(res.message);
    },
  });
};

export const useApproveVendor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: vendor.approveVendor,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["pending-vendors-list"] });
      queryClient.invalidateQueries({ queryKey: ["active-vendors-list"] });
      toast.success(res.message);
    },
    onError: (res) => {
      toast.error(res.message);
    },
  });
};

export const useRejectVendor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: vendor.rejectVendor,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["pending-vendors-list"] });
      queryClient.invalidateQueries({ queryKey: ["declined-vendors-list"] });
      toast.success(res.message);
    },
    onError: (res) => {
      toast.error(res.message);
    },
  });
};

export const useToggleVendorStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: vendor.toggleStatus,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["active-vendors-list"] });
      toast.success(res.message);
    },
    onError: (res) => {
      toast.error(res.message);
    },
  });
};
