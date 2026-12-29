import { rider } from "@/lib/services/rider.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useRegisterRider = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: rider.registerRider,
    onSuccess: (res) => {
      toast.success(res.message || "Rider registered successfully");
      queryClient.invalidateQueries({ queryKey: ["all-pending-riders"] });
      queryClient.invalidateQueries({ queryKey: ["all-riders"] });
    },
    onError: (res) => {
      toast.error(res.message || "Rider registration failed");
    },
  });
};


export const useApproveRiders = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: rider.approveRider,
    onSuccess: (res) => {
      toast.success(res.message || "Rider approved");
      queryClient.invalidateQueries({ queryKey: ["all-pending-riders"] });
      queryClient.invalidateQueries({ queryKey: ["all-approved-riders"] });
    },
    onError: (res) => {
      toast.error(res.message || "Failed to approve rider");
    },
  });
};

export const useRejectRiders = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: rider.rejectRider,
    onSuccess: (res) => {
      toast.success(res.message || "Rider declined");
      queryClient.invalidateQueries({ queryKey: ["all-pending-riders"] });
      queryClient.invalidateQueries({ queryKey: ["all-declined-riders"] });
    },
    onError: (res) => {
      toast.error(res.message || "Failed to decline rider");
    },
  });
};

export const useSusupendRiders = () => {
  return useMutation({
    mutationFn: rider.suspendRider,
    onSuccess: (res) => {
      toast.success(res.message || "Rider suspended");
    },
    onError: (res) => {
      toast.error(res.message || "Failed to suspend rider");
    },
  });
};
