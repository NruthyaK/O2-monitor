import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAlerts, useMarkAlertAsRead } from "@/hooks/useOxygenData";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertTriangle, AlertCircle, Info, X } from "lucide-react";
import { toast } from "sonner";
import { Timestamp } from "firebase/firestore";
import { cylinderRuntimeSimulation } from "@/services/cylinderRuntimeSimulationService";

interface AlertSystemProps {
  facilityId: string;
}

export const AlertSystem = ({ facilityId }: AlertSystemProps) => {
  const { data: alerts = [], isLoading } = useAlerts(facilityId);
  const { mutate: markAsRead, mutateAsync: markAsReadAsync } = useMarkAlertAsRead();
  const [expandedAlertId, setExpandedAlertId] = useState<string | null>(null);
  const shownCriticalAlertIds = useRef<Set<string>>(new Set());
  const navigate = useNavigate();

  const canClearNotifications = useMemo(() => {
    return !cylinderRuntimeSimulation.hasPendingReplacements(facilityId);
  },  [facilityId]);

  // Show toast once per alert id.
  useEffect(() => {
    const criticalAlerts = alerts.filter((alert) => alert.type === "critical");
    criticalAlerts.forEach((alert) => {
      const alertId = alert.id || "";

      if (alertId && !shownCriticalAlertIds.current.has(alertId)) {
        shownCriticalAlertIds.current.add(alertId);

        const timeString =
          alert.timestamp instanceof Timestamp
            ? alert.timestamp.toDate().toLocaleTimeString()
            : alert.timestamp instanceof Date
              ? alert.timestamp.toLocaleTimeString()
              : String(alert.timestamp);

        toast.error(alert.message, {
          description: timeString,
          duration: 10000,
        });
      }
    });
  }, [alerts]);

  if (isLoading) return null;

  if (alerts.length === 0) return null;

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "critical":
        return <AlertTriangle className="h-4 w-4" />;
      case "warning":
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Info className="h-4 w-4" />;
    }
  };

  const getAlertClassName = (type: string) => {
    switch (type) {
      case "critical":
        return "border-red-500 bg-red-50 dark:bg-red-950";
      case "warning":
        return "border-yellow-500 bg-yellow-50 dark:bg-yellow-950";
      default:
        return "border-blue-500 bg-blue-50 dark:bg-blue-950";
    }
  };

  const handleChangeNow = (alertId: string, cylinderId: string) => {
    const cylinder = cylinderRuntimeSimulation.getCylinder(facilityId, cylinderId);
    const query = new URLSearchParams({
      cylinderId,
      cylinderCode: cylinder?.serialNumber || "",
      location: cylinder?.location || "",
      fromAlert: "true",
    });
    navigate(`/add-record?${query.toString()}`);
    setExpandedAlertId(alertId);
  };

  const handleClearNotifications = async () => {
    if (!canClearNotifications) return;
    const visibleAlerts = alerts.slice(0, 5).filter((alert) => alert.id);
    await Promise.all(
      visibleAlerts.map((alert) => markAsReadAsync(alert.id as string))
    );
    toast.success("Visible notifications cleared.");
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-2 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-destructive animate-pulse" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Alert Messages</h3>
        </div>
        <Button
          size="sm"
          variant="ghost"
          disabled={!canClearNotifications}
          onClick={() => void handleClearNotifications()}
          className="text-xs font-semibold hover:bg-destructive/10 hover:text-destructive"
        >
          Clear Notifications
        </Button>
      </div>
      {!canClearNotifications && (
        <p className="text-xs text-muted-foreground">
          Replace critical cylinders to clear notifications.
        </p>
      )}
      {alerts.length > 0 && (() => {
        const alert = alerts[0];
        const cylinder = cylinderRuntimeSimulation.getCylinder(facilityId, alert.cylinderId);
        const isExpanded = expandedAlertId === alert.id;
        return (
          <Alert key={alert.id} className={`${getAlertClassName(alert.type)} animate-in fade-in slide-in-from-top-2 duration-500`}>
            <div className="flex items-start justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  setExpandedAlertId((prev) => (prev === alert.id ? null : alert.id || null))
                }
                className="flex items-start space-x-3 text-left w-full"
              >
                {getAlertIcon(alert.type)}
                <div className="flex-1">
                  <AlertTitle className="font-bold">
                    {alert.type === "critical"
                      ? "🚨 Action Required"
                      : alert.type === "warning"
                      ? "⚠️ Attention Needed"
                      : "ℹ️ Information"}
                  </AlertTitle>
                  <AlertDescription className="text-sm">{alert.message}</AlertDescription>
                  <p className="text-xs text-muted-foreground mt-1 font-medium bg-background/50 inline-block px-1.5 py-0.5 rounded">
                    {cylinder?.location || "Unknown location"} |{" "}
                    {cylinder?.serialNumber || "Unknown code"}
                  </p>
                </div>
              </button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => alert.id && markAsRead(alert.id)}
                className="hover:bg-background/20 rounded-full"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            {isExpanded && alert.id && (
              <div className="mt-4 flex justify-end">
                <Button
                  size="sm"
                  onClick={() => handleChangeNow(alert.id as string, alert.cylinderId)}
                  className="bg-primary hover:bg-primary/90 font-bold"
                >
                  Change now
                </Button>
              </div>
            )}
          </Alert>
        );
      })()}
      {alerts.length > 1 && (
        <div className="text-[10px] font-bold text-muted-foreground pl-2 uppercase tracking-widest animate-pulse">
          +{alerts.length - 1} more pending alerts
        </div>
      )}
    </div>
  );
};
