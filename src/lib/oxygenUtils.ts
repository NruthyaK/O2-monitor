import { Timestamp } from "firebase/firestore";

/**
 * Format a Firestore timestamp to a readable string
 */
export const formatTimestamp = (timestamp: Timestamp | Date | null): string => {
  if (!timestamp) return "N/A";
  
  const date = timestamp instanceof Timestamp ? timestamp.toDate() : timestamp;
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
};

/**
 * Get status color class for Tailwind
 */
export const getStatusColorClass = (
  status: string
): "text-green-500" | "text-yellow-500" | "text-red-500" | "text-gray-500" => {
  switch (status) {
    case "active":
    case "normal":
      return "text-green-500";
    case "maintenance":
    case "warning":
      return "text-yellow-500";
    case "inactive":
    case "critical":
      return "text-red-500";
    default:
      return "text-gray-500";
  }
};

/**
 * Determine if oxygen level is critical
 */
export const isCriticalLevel = (level: number): boolean => {
  return level < 20;
};

/**
 * Determine if oxygen level is warning
 */
export const isWarningLevel = (level: number): boolean => {
  return level >= 20 && level < 50;
};

/**
 * Get alert type based on oxygen level
 */
export const getAlertTypeFromLevel = (
  level: number
): "critical" | "warning" | "info" => {
  if (isCriticalLevel(level)) return "critical";
  if (isWarningLevel(level)) return "warning";
  return "info";
};

/**
 * Calculate average oxygen level
 */
export const calculateAverageOxygenLevel = (
  levels: number[]
): number => {
  if (levels.length === 0) return 0;
  const sum = levels.reduce((acc, level) => acc + level, 0);
  return Math.round(sum / levels.length);
};

/**
 * Sort readings by timestamp (newest first)
 */
export const sortReadingsByTime = (readings: any[]): any[] => {
  return [...readings].sort((a, b) => {
    const timeA = a.timestamp instanceof Timestamp ? a.timestamp.toDate() : new Date(a.timestamp);
    const timeB = b.timestamp instanceof Timestamp ? b.timestamp.toDate() : new Date(b.timestamp);
    return timeB.getTime() - timeA.getTime();
  });
};

/**
 * Group readings by cylinder
 */
export const groupReadingsByCylinder = (readings: any[]): Map<string, any[]> => {
  const grouped = new Map<string, any[]>();
  
  readings.forEach((reading) => {
    if (!grouped.has(reading.cylinderId)) {
      grouped.set(reading.cylinderId, []);
    }
    grouped.get(reading.cylinderId)!.push(reading);
  });

  return grouped;
};

/**
 * Get latest reading for each cylinder
 */
export const getLatestReadingPerCylinder = (readings: any[]): Map<string, any> => {
  const grouped = groupReadingsByCylinder(readings);
  const latest = new Map<string, any>();

  grouped.forEach((cylinderReadings, cylinderId) => {
    const sorted = sortReadingsByTime(cylinderReadings);
    if (sorted.length > 0) {
      latest.set(cylinderId, sorted[0]);
    }
  });

  return latest;
};

/**
 * Export readings to CSV
 */
export const exportReadingsToCSV = (readings: any[], filename: string = "readings.csv"): void => {
  const headers = ["Cylinder ID", "Oxygen Level (%)", "Pressure (PSI)", "Timestamp", "Status", "Notes"];
  const rows = readings.map((reading) => [
    reading.cylinderId,
    reading.oxygenLevelPercentage,
    reading.pressurePsi,
    formatTimestamp(reading.timestamp),
    reading.status,
    reading.notes || "",
  ]);

  const csv = [
    headers.join(","),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
  ].join("\n");

  const blob = new Blob([csv], { type: "text/csv" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

/**
 * Generate fake readings for testing (development only)
 */
export const generateMockReadings = (
  cylinderId: string,
  facilityId: string,
  count: number = 10
): any[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `mock-${i}`,
    cylinderId,
    oxygenLevelPercentage: Math.round(Math.random() * 100),
    pressurePsi: Math.round(Math.random() * 3000),
    timestamp: new Date(Date.now() - i * 3600000),
    notes: `Mock reading ${i}`,
    status: ["normal", "warning", "critical"][Math.floor(Math.random() * 3)],
    facilityId,
  }));
};

/**
 * Parse CSV to readings
 */
export const parseCSVToReadings = (
  csv: string,
  cylinderId: string,
  facilityId: string
): any[] => {
  const lines = csv.split("\n").slice(1); // Skip header
  return lines
    .filter((line) => line.trim())
    .map((line) => {
      const [level, pressure, , status, notes] = line.split(",").map((s) => s.replace(/"/g, "").trim());
      return {
        cylinderId,
        oxygenLevelPercentage: parseFloat(level),
        pressurePsi: parseFloat(pressure),
        timestamp: new Date(),
        status,
        notes,
        facilityId,
      };
    });
};
