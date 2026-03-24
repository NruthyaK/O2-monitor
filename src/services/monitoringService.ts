import { createAlert, subscribeToReadings, OxygenReading, Alert } from "@/services/oxygenService";
import { Timestamp } from "firebase/firestore";

interface ThresholdSettings {
  criticalLevel: number;
  warningLevel: number;
  checkIntervalMs: number;
}

const DEFAULT_THRESHOLDS: ThresholdSettings = {
  criticalLevel: 20,
  warningLevel: 50,
  checkIntervalMs: 5000,
};

export class OxygenMonitoringService {
  private lastAlertTime: Map<string, number> = new Map();
  private alertCooldown: number = 300000; // 5 minutes cooldown between alerts for same cylinder
  private subscriptions: Map<string, () => void> = new Map();

  /**
   * Start monitoring oxygen levels for a facility
   */
  startMonitoring(
    facilityId: string,
    thresholds: Partial<ThresholdSettings> = {}
  ): () => void {
    const settings = { ...DEFAULT_THRESHOLDS, ...thresholds };

    // Subscribe to readings
    const unsubscribe = subscribeToReadings(
      facilityId,
      (readings) => {
        this.checkReadingsForAlerts(readings, facilityId, settings);
      }
    );

    // Store subscription for cleanup
    this.subscriptions.set(facilityId, unsubscribe);

    // Return cleanup function
    return () => {
      unsubscribe();
      this.subscriptions.delete(facilityId);
    };
  }

  /**
   * Stop monitoring for a facility
   */
  stopMonitoring(facilityId: string): void {
    const unsubscribe = this.subscriptions.get(facilityId);
    if (unsubscribe) {
      unsubscribe();
      this.subscriptions.delete(facilityId);
    }
  }

  /**
   * Private: Check readings and create alerts if needed
   */
  private async checkReadingsForAlerts(
    readings: (OxygenReading & { id: string })[],
    facilityId: string,
    settings: ThresholdSettings
  ): Promise<void> {
    const now = Date.now();

    for (const reading of readings) {
      const cylinderId = reading.cylinderId;
      const lastAlert = this.lastAlertTime.get(cylinderId) || 0;

      // Skip if alert was recent (cooldown)
      if (now - lastAlert < this.alertCooldown) {
        continue;
      }

      let alertNeeded = false;
      let alertType: "critical" | "warning" = "warning";
      let message = "";
      const code = reading.cylinderCode || reading.cylinderId;
      const location = reading.cylinderLocation || "Unknown";

      if (reading.oxygenLevelPercentage < settings.criticalLevel) {
        alertNeeded = true;
        alertType = "critical";
        message = `Urgent — The oxygen cylinder at ${location} is critically low (only ${reading.oxygenLevelPercentage}% remaining). It must be replaced immediately to avoid putting patients at risk.`;
      } else if (reading.oxygenLevelPercentage < settings.warningLevel) {
        alertNeeded = true;
        alertType = "warning";
        message = `Low Oxygen Warning — The cylinder at ${location} is running low (${reading.oxygenLevelPercentage}% remaining). Please arrange a replacement soon before it runs out.`;
      }

      if (alertNeeded) {
        try {
          await createAlert({
            cylinderId,
            type: alertType,
            message,
            timestamp: new Date(),
            read: false,
            facilityId,
            actionRequired: alertType === "critical",
          });

          this.lastAlertTime.set(cylinderId, now);
        } catch (error) {
          console.error("Failed to create alert:", error);
        }
      }
    }
  }

  /**
   * Stop all monitoring
   */
  stopAllMonitoring(): void {
    this.subscriptions.forEach((unsubscribe) => {
      unsubscribe();
    });
    this.subscriptions.clear();
    this.lastAlertTime.clear();
  }

  /**
   * Reset cooldown for a cylinder (allow immediate alert)
   */
  resetCooldown(cylinderId: string): void {
    this.lastAlertTime.delete(cylinderId);
  }

  /**
   * Reset cooldown for all cylinders
   */
  resetAllCooldowns(): void {
    this.lastAlertTime.clear();
  }
}

// Create singleton instance
export const oxygenMonitor = new OxygenMonitoringService();
