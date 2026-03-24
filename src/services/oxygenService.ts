import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  onSnapshot,
  QueryConstraint,
  orderBy,
  limit,
  Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";

export interface OxygenReading {
  id?: string;
  cylinderId: string;
  cylinderCode?: string;
  cylinderLocation?: string;
  oxygenLevelPercentage: number;
  pressurePsi: number;
  patientName?: string;
  patientAge?: number;
  patientBloodGroup?: string;
  timestamp: Timestamp | Date;
  notes?: string;
  status: "normal" | "warning" | "critical";
  facilityId: string;
}

export interface Cylinder {
  id?: string;
  serialNumber: string;
  capacityLitres: number;
  currentStatus: "active" | "maintenance" | "inactive";
  lastFillDate: Timestamp | Date;
  nextMaintenanceDate: Timestamp | Date;
  location: string;
  currentPressurePsi: number;
  facilityId: string;
  wardName?: string;
  assignedPatientId?: string;
}

export interface Alert {
  id?: string;
  cylinderId: string;
  type: "critical" | "warning" | "info";
  message: string;
  timestamp: Timestamp | Date;
  read: boolean;
  facilityId: string;
  actionRequired?: boolean;
}

export interface ContactMessage {
  id?: string;
  name: string;
  email: string;
  organization: string;
  phone?: string;
  subject: string;
  message: string;
  timestamp: Timestamp | Date;
}

export interface CylinderReplacement {
  id?: string;
  cylinderId: string;
  oldSerialNumber: string;
  oldPressurePsi: number;
  newSerialNumber: string;
  newLocation: string;
  newCapacityLitres: number;
  staffName: string;
  notes?: string;
  replacedAt: Timestamp | Date;
  facilityId: string;
}

const localRuntimeReadings = new Map<string, (OxygenReading & { id: string })[]>();
const localRuntimeAlerts = new Map<string, (Alert & { id: string })[]>();
const LOCAL_RUNTIME_READINGS_KEY = "o2monitor.runtime.readings";
const LOCAL_RUNTIME_ALERTS_KEY = "o2monitor.runtime.alerts";

const loadRuntimeStore = <T>(key: string): Map<string, T[]> => {
  if (typeof window === "undefined") return new Map<string, T[]>();
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Map<string, T[]>();
    const parsed = JSON.parse(raw) as Record<string, T[]>;
    return new Map<string, T[]>(Object.entries(parsed));
  } catch {
    return new Map<string, T[]>();
  }
};

const persistRuntimeStore = <T>(key: string, store: Map<string, T[]>) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(Object.fromEntries(store)));
  } catch {
    // Ignore persistence issues silently to avoid blocking writes.
  }
};

const getTimeMillis = (value: Timestamp | Date | string | unknown) => {
  if (value instanceof Timestamp) return value.toMillis();
  if (value instanceof Date) return value.getTime();
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime();
};

const mergeAndSortByNewest = <T extends { timestamp: Timestamp | Date | string }>(
  remote: T[],
  local: T[]
) => {
  return [...remote, ...local].sort(
    (a, b) => getTimeMillis(b.timestamp) - getTimeMillis(a.timestamp)
  );
};

(() => {
  const savedReadings = loadRuntimeStore<OxygenReading & { id: string }>(
    LOCAL_RUNTIME_READINGS_KEY
  );
  const savedAlerts = loadRuntimeStore<Alert & { id: string }>(LOCAL_RUNTIME_ALERTS_KEY);
  savedReadings.forEach((value, key) => localRuntimeReadings.set(key, value));
  savedAlerts.forEach((value, key) => localRuntimeAlerts.set(key, value));
})();

// Oxygen Readings
export const addOxygenReading = async (reading: OxygenReading) => {
  try {
    const docRef = await addDoc(collection(db, "readings"), {
      ...reading,
      timestamp: Timestamp.now(),
    });

    // Always update local storage for immediate UI feedback
    const runtimeReading: OxygenReading & { id: string } = {
      ...reading,
      id: docRef.id,
      timestamp: new Date(),
    };
    const existing = localRuntimeReadings.get(reading.facilityId) || [];
    localRuntimeReadings.set(reading.facilityId, [runtimeReading, ...existing]);
    persistRuntimeStore(LOCAL_RUNTIME_READINGS_KEY, localRuntimeReadings);

    return docRef.id;
  } catch (error) {
    console.error("Error adding reading in Firestore, using runtime fallback:", error);
    const fallbackId = `local-reading-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const runtimeReading: OxygenReading & { id: string } = {
      ...reading,
      id: fallbackId,
      timestamp: new Date(),
    };
    const existing = localRuntimeReadings.get(reading.facilityId) || [];
    localRuntimeReadings.set(reading.facilityId, [runtimeReading, ...existing]);
    persistRuntimeStore(LOCAL_RUNTIME_READINGS_KEY, localRuntimeReadings);
    return fallbackId;
  }
};

export const getOxygenReadings = async (
  facilityId: string,
  cylinderId?: string,
  limitCount: number = 100
) => {
  const localReadings = (localRuntimeReadings.get(facilityId) || []).filter((reading) =>
    cylinderId ? reading.cylinderId === cylinderId : true
  );

  try {
    const constraints: QueryConstraint[] = [
      where("facilityId", "==", facilityId),
      orderBy("timestamp", "desc"),
      limit(limitCount),
    ];

    if (cylinderId) {
      constraints.splice(1, 0, where("cylinderId", "==", cylinderId));
    }

    const q = query(collection(db, "readings"), ...constraints);
    const snapshot = await getDocs(q);
    const remoteReadings = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as (OxygenReading & { id: string })[];
    return mergeAndSortByNewest(remoteReadings, localReadings).slice(0, limitCount);
  } catch (error) {
    console.error("Error fetching readings from Firestore, using runtime fallback:", error);
    return mergeAndSortByNewest([], localReadings).slice(0, limitCount);
  }
};

export const subscribeToReadings = (
  facilityId: string,
  callback: (readings: (OxygenReading & { id: string })[]) => void,
  cylinderId?: string
) => {
  const constraints: QueryConstraint[] = [
    where("facilityId", "==", facilityId),
    orderBy("timestamp", "desc"),
    limit(100),
  ];

  if (cylinderId) {
    constraints.splice(1, 0, where("cylinderId", "==", cylinderId));
  }

  const q = query(collection(db, "readings"), ...constraints);
  return onSnapshot(
    q,
    (snapshot) => {
      const remoteReadings = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as (OxygenReading & { id: string })[];
      const localReadings = (localRuntimeReadings.get(facilityId) || []).filter((reading) =>
        cylinderId ? reading.cylinderId === cylinderId : true
      );
      callback(mergeAndSortByNewest(remoteReadings, localReadings).slice(0, 100));
    },
    (error) => {
      console.error("Readings subscription failed, using runtime fallback:", error);
      const localReadings = (localRuntimeReadings.get(facilityId) || []).filter((reading) =>
        cylinderId ? reading.cylinderId === cylinderId : true
      );
      callback(mergeAndSortByNewest([], localReadings).slice(0, 100));
    }
  );
};

// Cylinders
export const addCylinder = async (cylinder: Cylinder) => {
  try {
    const docRef = await addDoc(collection(db, "cylinders"), cylinder);
    return docRef.id;
  } catch (error) {
    console.error("Error adding cylinder:", error);
    throw error;
  }
};

export const getCylinders = async (facilityId: string) => {
  try {
    const q = query(collection(db, "cylinders"), where("facilityId", "==", facilityId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as (Cylinder & { id: string })[];
  } catch (error) {
    console.error("Error fetching cylinders:", error);
    throw error;
  }
};

export const subscribeToCylinders = (
  facilityId: string,
  callback: (cylinders: (Cylinder & { id: string })[]) => void
) => {
  const q = query(collection(db, "cylinders"), where("facilityId", "==", facilityId));
  return onSnapshot(q, (snapshot) => {
    const cylinders = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as (Cylinder & { id: string })[];
    callback(cylinders);
  });
};

export const updateCylinder = async (cylinderId: string, data: Partial<Cylinder>) => {
  try {
    await updateDoc(doc(db, "cylinders", cylinderId), data);
  } catch (error) {
    console.error("Error updating cylinder:", error);
    throw error;
  }
};

// Alerts
export const createAlert = async (alert: Alert) => {
  try {
    const docRef = await addDoc(collection(db, "alerts"), {
      ...alert,
      timestamp: Timestamp.now(),
    });

    // Always update local storage for immediate UI feedback
    const runtimeAlert: Alert & { id: string } = {
      ...alert,
      id: docRef.id,
      timestamp: new Date(),
    };
    const existing = localRuntimeAlerts.get(alert.facilityId) || [];
    localRuntimeAlerts.set(alert.facilityId, [runtimeAlert, ...existing]);
    persistRuntimeStore(LOCAL_RUNTIME_ALERTS_KEY, localRuntimeAlerts);

    return docRef.id;
  } catch (error) {
    console.error("Error creating alert in Firestore, using runtime fallback:", error);
    const fallbackId = `local-alert-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const runtimeAlert: Alert & { id: string } = {
      ...alert,
      id: fallbackId,
      timestamp: new Date(),
    };
    const existing = localRuntimeAlerts.get(alert.facilityId) || [];
    localRuntimeAlerts.set(alert.facilityId, [runtimeAlert, ...existing]);
    persistRuntimeStore(LOCAL_RUNTIME_ALERTS_KEY, localRuntimeAlerts);
    return fallbackId;
  }
};

export const getUnreadAlerts = async (facilityId: string) => {
  const localAlerts = (localRuntimeAlerts.get(facilityId) || []).filter(
    (alert) => !alert.read
  );

  try {
    const q = query(
      collection(db, "alerts"),
      where("facilityId", "==", facilityId),
      where("read", "==", false),
      orderBy("timestamp", "desc")
    );
    const snapshot = await getDocs(q);
    const remoteAlerts = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as (Alert & { id: string })[];
    return mergeAndSortByNewest(remoteAlerts, localAlerts);
  } catch (error) {
    console.error("Error fetching alerts from Firestore, using runtime fallback:", error);
    return mergeAndSortByNewest([], localAlerts);
  }
};

export const getAllAlerts = async (facilityId: string) => {
  const localAlerts = localRuntimeAlerts.get(facilityId) || [];

  try {
    const q = query(
      collection(db, "alerts"),
      where("facilityId", "==", facilityId),
      orderBy("timestamp", "desc")
    );
    const snapshot = await getDocs(q);
    const remoteAlerts = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as (Alert & { id: string })[];
    return mergeAndSortByNewest(remoteAlerts, localAlerts);
  } catch (error) {
    console.error("Error fetching all alerts from Firestore, using runtime fallback:", error);
    return mergeAndSortByNewest([], localAlerts);
  }
};

export const subscribeToAlerts = (
  facilityId: string,
  callback: (alerts: (Alert & { id: string })[]) => void
) => {
  const q = query(
    collection(db, "alerts"),
    where("facilityId", "==", facilityId),
    where("read", "==", false),
    orderBy("timestamp", "desc")
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const remoteAlerts = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as (Alert & { id: string })[];
      const localAlerts = (localRuntimeAlerts.get(facilityId) || []).filter(
        (alert) => !alert.read
      );
      callback(mergeAndSortByNewest(remoteAlerts, localAlerts));
    },
    (error) => {
      console.error("Alerts subscription failed, using runtime fallback:", error);
      const localAlerts = (localRuntimeAlerts.get(facilityId) || []).filter(
        (alert) => !alert.read
      );
      callback(mergeAndSortByNewest([], localAlerts));
    }
  );
};

export const subscribeToAllAlerts = (
  facilityId: string,
  callback: (alerts: (Alert & { id: string })[]) => void
) => {
  const q = query(
    collection(db, "alerts"),
    where("facilityId", "==", facilityId),
    orderBy("timestamp", "desc")
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const remoteAlerts = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as (Alert & { id: string })[];
      const localAlerts = localRuntimeAlerts.get(facilityId) || [];
      callback(mergeAndSortByNewest(remoteAlerts, localAlerts));
    },
    (error) => {
      console.error("All alerts subscription failed, using runtime fallback:", error);
      const localAlerts = localRuntimeAlerts.get(facilityId) || [];
      callback(mergeAndSortByNewest([], localAlerts));
    }
  );
};

export const markAlertAsRead = async (alertId: string) => {
  try {
    await updateDoc(doc(db, "alerts", alertId), { read: true });
  } catch (error) {
    console.error("Error marking alert as read in Firestore, using runtime fallback:", error);
    localRuntimeAlerts.forEach((alerts, facilityId) => {
      const updated = alerts.map((alert) =>
        alert.id === alertId ? { ...alert, read: true } : alert
      );
      localRuntimeAlerts.set(facilityId, updated);
    });
    persistRuntimeStore(LOCAL_RUNTIME_ALERTS_KEY, localRuntimeAlerts);
  }
};

// Analytics
export const getOxygenStats = async (facilityId: string, dayCount: number = 7) => {
  try {
    const readings = await getOxygenReadings(facilityId, undefined, 1000);
    
    const stats = readings.reduce((acc, reading) => {
      const dayKey = reading.timestamp instanceof Timestamp
        ? reading.timestamp.toDate().toLocaleDateString()
        : new Date(reading.timestamp).toLocaleDateString();

      if (!acc[dayKey]) {
        acc[dayKey] = { total: 0, count: 0, min: 100, max: 0 };
      }

      acc[dayKey].total += reading.oxygenLevelPercentage;
      acc[dayKey].count += 1;
      acc[dayKey].min = Math.min(acc[dayKey].min, reading.oxygenLevelPercentage);
      acc[dayKey].max = Math.max(acc[dayKey].max, reading.oxygenLevelPercentage);

      return acc;
    }, {} as Record<string, { total: number; count: number; min: number; max: number }>);

    return Object.entries(stats).map(([day, data]) => ({
      day,
      average: Math.round(data.total / data.count),
      min: data.min,
      max: data.max,
    }));
  } catch (error) {
    console.error("Error fetching oxygen stats:", error);
    throw error;
  }
};

// Contact Messages
export const addContactMessage = async (message: Omit<ContactMessage, "timestamp">) => {
  try {
    const docRef = await addDoc(collection(db, "contact_messages"), {
      ...message,
      timestamp: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding contact message:", error);
    throw error;
  }
};

// Cylinder Replacements
export const addCylinderReplacement = async (replacement: Omit<CylinderReplacement, "replacedAt">) => {
  try {
    const docRef = await addDoc(collection(db, "cylinder_replacements"), {
      ...replacement,
      replacedAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error logging cylinder replacement:", error);
    throw error;
  }
};
// Hospital Count
export const getHospitalCount = async () => {
  try {
    const snapshot = await getDocs(collection(db, "users"));
    return snapshot.size;
  } catch (error) {
    console.error("Error fetching hospital count:", error);
    return 0;
  }
};export const clearLocalRuntimeData = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(LOCAL_RUNTIME_READINGS_KEY);
  localStorage.removeItem(LOCAL_RUNTIME_ALERTS_KEY);
  localRuntimeReadings.clear();
  localRuntimeAlerts.clear();
  console.log("Local runtime mock data cleared.");
};
