import { addOxygenReading, createAlert, addCylinderReplacement } from "@/services/oxygenService";

const SIMULATION_INTERVAL_MS = 10000;
const PRESSURE_DROP_PER_TICK = 20;
const PERCENTAGE_DROP_PER_TICK = 1;
const PRESSURE_ALERT_THRESHOLD = 200;
const STORAGE_KEY = "o2monitor.simulation.runtime.v2";
const SESSION_KEY = "o2monitor.simulation.session";

export interface RuntimeCylinder {
  id: string;
  serialNumber: string;
  label: string;
  location: string;
  maxPressurePsi: number;
  pressurePsi: number;
  capacityLitres?: number;
  oxygenLevelPercentage: number;
  currentStatus: "active" | "maintenance" | "inactive";
  facilityId: string;
  needsReplacement: boolean;
  alertSent: boolean;
}

export interface CylinderReplacementHistoryItem {
  id: string;
  cylinderId: string;
  oldSerialNumber: string;
  oldPressurePsi: number;
  oldOxygenLevelPercentage: number;
  newSerialNumber: string;
  newLocation: string;
  newCapacityLitres: number;
  staffName: string;
  notes: string;
  replacedAt: string;
}

export interface FacilitySimulationState {
  facilityId: string;
  cylinders: RuntimeCylinder[];
  history: CylinderReplacementHistoryItem[];
  lastUpdatedAt: string;
}

interface PersistedSimulationStore {
  facilities: Record<string, FacilitySimulationState>;
}

interface ReplacementInput {
  cylinderId: string;
  newSerialNumber: string;
  newLocation: string;
  newCapacityLitres: number;
  staffName: string;
  notes?: string;
}

type StateListener = (facilityId: string, state: FacilitySimulationState) => void;

// Remove hardcoded demo data generators to ensure new hospitals start empty.


const defaultCylinders = (facilityId: string): RuntimeCylinder[] => {
  // Return empty array for brand new hospitals
  console.log(`[Simulation] Providing default (empty) cylinders for facility: ${facilityId}`);
  return [];
};


// Derive status from PSI so the table and the pie chart always agree
const getPsiStatus = (psi: number): "active" | "maintenance" | "inactive" => {
  if (psi <= 0)   return "inactive";
  if (psi < 300)  return "inactive";
  if (psi < 800)  return "maintenance";
  return "active";
};

class CylinderRuntimeSimulationService {
  private facilities = new Map<string, FacilitySimulationState>();
  private listeners = new Set<StateListener>();
  private intervalId: ReturnType<typeof setInterval> | null = null;

  initialize(facilityId: string) {
    if (!facilityId) {
      console.warn("[Simulation] Cannot initialize with empty facilityId");
      return;
    }
    console.log(`[Simulation] Initializing for facility: ${facilityId}`);
    this.ensureFacilityState(facilityId);
    this.startRuntime();
    this.emitState(facilityId);
  }

  subscribe(listener: StateListener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  getFacilityState(facilityId: string) {
    this.ensureFacilityState(facilityId);
    return this.facilities.get(facilityId)!;
  }

  getCylinders(facilityId: string) {
    return [...this.getFacilityState(facilityId).cylinders];
  }

  getCylinder(facilityId: string, cylinderId: string) {
    return this.getFacilityState(facilityId).cylinders.find(
      (cylinder) => cylinder.id === cylinderId
    );
  }

  hasPendingReplacements(facilityId: string) {
    return this.getFacilityState(facilityId).cylinders.some(
      (cylinder) => cylinder.needsReplacement
    );
  }

  async recordManualReading(params: {
    facilityId: string;
    cylinderId: string;
    cylinderCode?: string;
    location?: string;
    pressurePsi: number;
    oxygenLevelPercentage: number;
    patientName?: string;
    patientAge?: number;
    patientBloodGroup?: string;
    notes?: string;
  }) {
    const state = this.ensureFacilityState(params.facilityId);
    let cylinder = state.cylinders.find((item) => item.id === params.cylinderId);
    
    if (!cylinder) {
      // Create new cylinder if it doesn't exist (e.g. adding first cylinder)
      cylinder = {
        id: params.cylinderId.startsWith('sim-') ? params.cylinderId : `sim-${params.facilityId}-${Date.now()}`,
        serialNumber: params.cylinderCode || "NEW-CYL",
        label: params.cylinderCode || "New Cylinder",
        location: params.location || "Main Ward", // Use provided location or default
        maxPressurePsi: 2000,
        pressurePsi: params.pressurePsi,
        oxygenLevelPercentage: params.oxygenLevelPercentage,
        currentStatus: "active",
        facilityId: params.facilityId,
        needsReplacement: false,
        alertSent: false,
      };
      state.cylinders.push(cylinder);
    }

    if (params.location) {
      cylinder.location = params.location;
    }

    cylinder.pressurePsi = Math.max(0, params.pressurePsi);
    cylinder.oxygenLevelPercentage = Math.min(
      100,
      Math.max(0, params.oxygenLevelPercentage)
    );
    cylinder.currentStatus = getPsiStatus(cylinder.pressurePsi);

    if (params.cylinderCode?.trim()) {
      cylinder.serialNumber = params.cylinderCode.trim();
      cylinder.label = params.cylinderCode.trim();
    }

    await this.persistReading(cylinder, params.notes || "Manual reading", {
      patientName: params.patientName,
      patientAge: params.patientAge,
      patientBloodGroup: params.patientBloodGroup,
    });

    if (cylinder.pressurePsi <= PRESSURE_ALERT_THRESHOLD) {
      await this.raiseReplacementAlert(state, cylinder);
    }

    this.saveStore();
    this.emitState(params.facilityId);
  }

  async replaceCylinder(facilityId: string, payload: ReplacementInput) {
    const state = this.ensureFacilityState(facilityId);
    const cylinder = state.cylinders.find((item) => item.id === payload.cylinderId);
    if (!cylinder) return;

    const historyItem: CylinderReplacementHistoryItem = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      cylinderId: cylinder.id,
      oldSerialNumber: cylinder.serialNumber,
      oldPressurePsi: cylinder.pressurePsi,
      oldOxygenLevelPercentage: cylinder.oxygenLevelPercentage,
      newSerialNumber: payload.newSerialNumber,
      newLocation: payload.newLocation,
      newCapacityLitres: payload.newCapacityLitres,
      staffName: payload.staffName,
      notes: payload.notes || "",
      replacedAt: new Date().toISOString(),
    };

    state.history.unshift(historyItem);
    
    // Store natively in Firestore Database
    try {
      await addCylinderReplacement({
        cylinderId: cylinder.id,
        facilityId,
        oldSerialNumber: cylinder.serialNumber,
        oldPressurePsi: cylinder.pressurePsi,
        newSerialNumber: payload.newSerialNumber,
        newLocation: payload.newLocation,
        newCapacityLitres: payload.newCapacityLitres,
        staffName: payload.staffName,
        notes: payload.notes || "",
      });
    } catch (e) {
      console.error("Failed to store native replacement history to Firestore", e);
    }

    cylinder.serialNumber = payload.newSerialNumber;
    cylinder.label = payload.newSerialNumber;
    cylinder.location = payload.newLocation;
    cylinder.capacityLitres = payload.newCapacityLitres;
    cylinder.maxPressurePsi = Math.max(100, payload.newCapacityLitres);
    cylinder.pressurePsi = cylinder.maxPressurePsi;
    cylinder.oxygenLevelPercentage = 100;
    cylinder.currentStatus = "active";
    cylinder.needsReplacement = false;
    cylinder.alertSent = false;

    await this.persistReading(cylinder, "Cylinder replaced");

    this.saveStore();
    this.emitState(facilityId);
  }

  private ensureFacilityState(facilityId: string) {
    const sessionFlagKey = `${SESSION_KEY}:${facilityId}`;
    const hasSessionData =
      typeof window !== "undefined" && sessionStorage.getItem(sessionFlagKey) === "1";

    if (this.facilities.has(facilityId)) {
      return this.facilities.get(facilityId)!;
    }

    this.loadStore();
    if (this.facilities.has(facilityId)) {
      return this.facilities.get(facilityId)!;
    }

    const initialState: FacilitySimulationState = {
      facilityId,
      cylinders: defaultCylinders(facilityId),
      history: [],
      lastUpdatedAt: new Date().toISOString(),
    };

    if (typeof window !== "undefined" && !hasSessionData) {
      sessionStorage.setItem(sessionFlagKey, "1");
    }

    this.facilities.set(facilityId, initialState);
    console.log(`[Simulation] Created new facility state for: ${facilityId}`, initialState);
    this.saveStore();
    return initialState;
  }

  private startRuntime() {
    if (this.intervalId) return;
    this.intervalId = setInterval(() => {
      void this.tickAllFacilities();
    }, SIMULATION_INTERVAL_MS);
  }

  private async tickAllFacilities() {
    const facilityEntries = Array.from(this.facilities.entries());

    for (const [facilityId, state] of facilityEntries) {
      for (const cylinder of state.cylinders) {
        if (cylinder.needsReplacement) continue;

        cylinder.pressurePsi = Math.max(0, cylinder.pressurePsi - PRESSURE_DROP_PER_TICK);
        cylinder.oxygenLevelPercentage = Math.max(
          0,
          cylinder.oxygenLevelPercentage - PERCENTAGE_DROP_PER_TICK
        );
        cylinder.currentStatus = getPsiStatus(cylinder.pressurePsi);

        await this.persistReading(cylinder, "Auto-decrement runtime reading");

        if (cylinder.pressurePsi <= PRESSURE_ALERT_THRESHOLD) {
          await this.raiseReplacementAlert(state, cylinder);
        }
      }

      state.lastUpdatedAt = new Date().toISOString();
      this.emitState(facilityId);
    }

    this.saveStore();
  }

  private async persistReading(
    cylinder: RuntimeCylinder,
    notes: string,
    patient?: {
      patientName?: string;
      patientAge?: number;
      patientBloodGroup?: string;
    }
  ) {
    const status: "normal" | "warning" | "critical" =
      cylinder.oxygenLevelPercentage < 20
        ? "critical"
        : cylinder.oxygenLevelPercentage < 50
          ? "warning"
          : "normal";

    await addOxygenReading({
      cylinderId: cylinder.id,
      cylinderCode: cylinder.serialNumber,
      cylinderLocation: cylinder.location,
      oxygenLevelPercentage: cylinder.oxygenLevelPercentage,
      pressurePsi: cylinder.pressurePsi,
      patientName: patient?.patientName,
      patientAge: patient?.patientAge,
      patientBloodGroup: patient?.patientBloodGroup,
      timestamp: new Date(),
      notes,
      status,
      facilityId: cylinder.facilityId,
    });
  }

  private async raiseReplacementAlert(
    state: FacilitySimulationState,
    cylinder: RuntimeCylinder
  ) {
    cylinder.needsReplacement = true;
    cylinder.currentStatus = "maintenance";

    if (cylinder.alertSent) return;
    cylinder.alertSent = true;

    await createAlert({
      cylinderId: cylinder.id,
      type: "critical",
      message: `CRITICAL: ${cylinder.serialNumber} at ${cylinder.location} reached ${cylinder.pressurePsi} PSI. Replace now.`,
      timestamp: new Date(),
      read: false,
      facilityId: state.facilityId,
      actionRequired: true,
    });
  }

  private emitState(facilityId: string) {
    const state = this.facilities.get(facilityId);
    if (!state) return;
    this.listeners.forEach((listener) => listener(facilityId, state));
  }

  private loadStore() {
    if (typeof window === "undefined") return;
    if (this.facilities.size > 0) return;

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as PersistedSimulationStore;
      Object.values(parsed.facilities || {}).forEach((facilityState) => {
        this.facilities.set(facilityState.facilityId, facilityState);
      });
    } catch {
      // Ignore invalid persisted state and start fresh.
    }
  }

  private saveStore() {
    if (typeof window === "undefined") return;
    try {
      const facilitiesObj = Object.fromEntries(this.facilities.entries());
      const payload: PersistedSimulationStore = { facilities: facilitiesObj };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore persistence failures silently.
    }
  }

  clearLocalData() {
    if (typeof window === "undefined") return;
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.clear();
    this.facilities.clear();
    this.listeners.forEach((listener) => {
      // Notify all listeners that data has been cleared
      this.facilities.forEach((_, id) => this.emitState(id));
    });
    console.log("Local simulation data cleared.");
  }

}

export const cylinderRuntimeSimulation = new CylinderRuntimeSimulationService();
