import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useEffect } from "react";
import {
  getOxygenReadings,
  subscribeToReadings,
  getCylinders,
  subscribeToCylinders,
  getUnreadAlerts,
  subscribeToAlerts,
  getAllAlerts,
  subscribeToAllAlerts,
  createAlert,
  markAlertAsRead,
  addOxygenReading,
  updateCylinder,
  OxygenReading,
  Cylinder,
  Alert,
  getOxygenStats,
  clearLocalRuntimeData,
} from "@/services/oxygenService";

// Oxygen Readings
export const useOxygenReadings = (facilityId: string, cylinderId?: string) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!facilityId) return;

    const unsubscribe = subscribeToReadings(
      facilityId,
      (readings) => {
        queryClient.setQueryData(["readings", facilityId, cylinderId], readings);
      },
      cylinderId
    );

    return () => unsubscribe();
  }, [facilityId, cylinderId, queryClient]);

  return useQuery({
    queryKey: ["readings", facilityId, cylinderId],
    queryFn: () => getOxygenReadings(facilityId, cylinderId),
    enabled: !!facilityId,
    staleTime: 5000,
    refetchInterval: 10000,
  });
};

export const useAddReading = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reading: OxygenReading) => addOxygenReading(reading),
    onSuccess: (_, reading) => {
      queryClient.invalidateQueries({
        queryKey: ["readings", reading.facilityId],
      });
    },
  });
};

// Cylinders
export const useCylinders = (facilityId: string) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!facilityId) return;

    const unsubscribe = subscribeToCylinders(facilityId, (cylinders) => {
      queryClient.setQueryData(["cylinders", facilityId], cylinders);
    });

    return () => unsubscribe();
  }, [facilityId, queryClient]);

  return useQuery({
    queryKey: ["cylinders", facilityId],
    queryFn: () => getCylinders(facilityId),
    enabled: !!facilityId,
    staleTime: 5000,
    refetchInterval: 15000,
  });
};

export const useUpdateCylinder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ cylinderId, data }: { cylinderId: string; data: Partial<Cylinder> }) =>
      updateCylinder(cylinderId, data),
    onSuccess: (_, { cylinderId }) => {
      queryClient.invalidateQueries({ queryKey: ["cylinders"] });
    },
  });
};

// Alerts
export const useAlerts = (facilityId: string) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!facilityId) return;

    const unsubscribe = subscribeToAlerts(facilityId, (alerts) => {
      queryClient.setQueryData(["alerts", facilityId], alerts);
    });

    return () => unsubscribe();
  }, [facilityId, queryClient]);

  return useQuery({
    queryKey: ["alerts", facilityId],
    queryFn: () => getUnreadAlerts(facilityId),
    enabled: !!facilityId,
    staleTime: 1000,
    refetchInterval: 5000,
  });
};

export const useAllAlerts = (facilityId: string) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!facilityId) return;

    const unsubscribe = subscribeToAllAlerts(facilityId, (alerts) => {
      queryClient.setQueryData(["all-alerts", facilityId], alerts);
    });

    return () => unsubscribe();
  }, [facilityId, queryClient]);

  return useQuery({
    queryKey: ["all-alerts", facilityId],
    queryFn: () => getAllAlerts(facilityId),
    enabled: !!facilityId,
    staleTime: 5000,
    refetchInterval: 10000,
  });
};

export const useCreateAlert = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (alert: Alert) => createAlert(alert),
    onSuccess: (_, alert) => {
      queryClient.invalidateQueries({
        queryKey: ["alerts", alert.facilityId],
      });
    },
  });
};

export const useMarkAlertAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (alertId: string) => markAlertAsRead(alertId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
    },
  });
};

// Analytics
export const useOxygenStats = (facilityId: string) => {
  return useQuery({
    queryKey: ["oxygenStats", facilityId],
    queryFn: () => getOxygenStats(facilityId),
    enabled: !!facilityId,
    staleTime: 30000,
    refetchInterval: 60000,
  });
};

export { clearLocalRuntimeData };
