import { useEffect } from "react";
import { oxygenMonitor } from "@/services/monitoringService";

interface MonitoringOptions {
  criticalLevel?: number;
  warningLevel?: number;
  checkIntervalMs?: number;
}

/**
 * Hook to start oxygen level monitoring for a facility
 */
export const useOxygenMonitoring = (facilityId: string | null, options?: MonitoringOptions) => {
  useEffect(() => {
    if (!facilityId) return;

    // Start monitoring
    const cleanup = oxygenMonitor.startMonitoring(facilityId, options);

    // Cleanup on unmount
    return cleanup;
  }, [facilityId, options?.criticalLevel, options?.warningLevel, options?.checkIntervalMs]);
};

/**
 * Hook to access the oxygen monitor service
 */
export const useOxygenMonitor = () => {
  return oxygenMonitor;
};
