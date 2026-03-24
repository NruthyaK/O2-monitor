import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Activity, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OxygenReadingForm } from "@/components/OxygenReadingForm";
import { useAuth } from "@/contexts/AuthContext";
import { cylinderRuntimeSimulation, RuntimeCylinder } from "@/services/cylinderRuntimeSimulationService";
import { Cylinder } from "@/services/oxygenService";

const AddRecord = () => {
  const { hospital } = useAuth();
  const facilityId = hospital?.id || "default-facility";
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [runtimeCylinders, setRuntimeCylinders] = useState<RuntimeCylinder[]>([]);

  const prefillCylinderId = searchParams.get("cylinderId") || undefined;
  const prefillCylinderCode = searchParams.get("cylinderCode") || undefined;
  const fromAlert = searchParams.get("fromAlert") === "true";

  useEffect(() => {
    cylinderRuntimeSimulation.initialize(facilityId);
    setRuntimeCylinders(cylinderRuntimeSimulation.getCylinders(facilityId));
    return cylinderRuntimeSimulation.subscribe((nextFacilityId, state) => {
      if (nextFacilityId !== facilityId) return;
      setRuntimeCylinders([...state.cylinders]);
    });
  }, [facilityId]);

  const cylinders: Cylinder[] = useMemo(
    () =>
      runtimeCylinders.map((cylinder) => ({
        id: cylinder.id,
        serialNumber: cylinder.serialNumber,
        capacityLitres: cylinder.maxPressurePsi,
        currentStatus: cylinder.currentStatus,
        lastFillDate: new Date(),
        nextMaintenanceDate: new Date(),
        location: cylinder.location,
        currentPressurePsi: cylinder.pressurePsi,
        facilityId: cylinder.facilityId,
      })),
    [runtimeCylinders]
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/30 py-10 px-4">
      <div className="w-full max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/dashboard" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-xl">O2</span>
              <span className="font-semibold text-xl text-primary">Monitor</span>
            </div>
          </Link>
          <Button variant="outline" onClick={() => navigate("/dashboard")} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>
        </div>

        <div className="glass-card p-8">
          <h1 className="text-2xl font-bold mb-2">Add Record</h1>
          <p className="text-sm text-muted-foreground mb-6">
            {fromAlert
              ? "This record was opened from a critical alert. Update the cylinder immediately."
              : "Record cylinder and patient details."}
          </p>

          <OxygenReadingForm
            facilityId={facilityId}
            cylinders={cylinders}
            initialValues={{
              cylinderId: prefillCylinderId,
              cylinderCode: prefillCylinderCode,
            }}
            onSuccess={() => navigate("/dashboard")}
          />
        </div>
      </div>
    </div>
  );
};

export default AddRecord;
