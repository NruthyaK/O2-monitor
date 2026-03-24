import { useState, useEffect, useMemo } from "react";
import { Timestamp } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { DashboardNavbar } from "@/components/layout/DashboardNavbar";
import { Footer } from "@/components/layout/Footer";
import { AlertSystem } from "@/components/AlertSystem";
import { 
  useOxygenReadings,
  useAlerts,
  useAllAlerts,
  clearLocalRuntimeData,
} from "@/hooks/useOxygenData";
import { useOxygenMonitoring } from "@/hooks/useMonitoring";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle2, 
  Bell, 
  TrendingUp,
  MapPin,
  Filter,
  RefreshCw,
  Clock,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  cylinderRuntimeSimulation,
  RuntimeCylinder,
  CylinderReplacementHistoryItem,
} from "@/services/cylinderRuntimeSimulationService";
import { DemoTour } from "@/components/DemoTour";

const Dashboard = () => {
  const { hospital } = useAuth();
  const { t } = useLanguage();
  const facilityId = hospital?.id || "default-facility";
  const [runtimeCylinders, setRuntimeCylinders] = useState<RuntimeCylinder[]>([]);
  const [replacementHistory, setReplacementHistory] = useState<CylinderReplacementHistoryItem[]>([]);
  const [runtimeLoading, setRuntimeLoading] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [demoTourOpen, setDemoTourOpen] = useState(false);
  const [notificationHistoryOpen, setNotificationHistoryOpen] = useState(false);
  const [replaceOpen, setReplaceOpen] = useState(false);
  const [targetCylinderId, setTargetCylinderId] = useState("");
  const [replaceForm, setReplaceForm] = useState({
    staffName: "",
    newSerialNumber: "",
    newLocation: "",
    newCapacityLitres: "2000",
    notes: "",
  });
  
  // Start oxygen level monitoring
  useOxygenMonitoring(facilityId, {
    criticalLevel: 20,
    warningLevel: 50,
  });
  
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [showAlertSettings, setShowAlertSettings] = useState(false);
  const [selectedWard, setSelectedWard] = useState("all");
  const navigate = useNavigate();

  // Fetch real-time data
  const { data: readings = [], isLoading: readingsLoading } = useOxygenReadings(facilityId);
  const { data: alerts = [] } = useAlerts(facilityId);
  const { data: allAlerts = [] } = useAllAlerts(facilityId);
  const cylindersLoading = runtimeLoading;

  useEffect(() => {
    setRuntimeLoading(true);
    cylinderRuntimeSimulation.initialize(facilityId);
    const initialState = cylinderRuntimeSimulation.getFacilityState(facilityId);
    setRuntimeCylinders([...initialState.cylinders]);
    setReplacementHistory([...initialState.history]);
    setRuntimeLoading(false);

    const unsubscribe = cylinderRuntimeSimulation.subscribe((nextFacilityId, state) => {
      if (nextFacilityId !== facilityId) return;
      setRuntimeCylinders([...state.cylinders]);
      setReplacementHistory([...state.history]);
    });

    return () => { unsubscribe(); };
  }, [facilityId]);

  useEffect(() => {
    const savedWard = localStorage.getItem("selectedWard");
    if (savedWard) setSelectedWard(savedWard);
  }, []);

  useEffect(() => {
    localStorage.setItem("selectedWard", selectedWard);
  }, [selectedWard]);

  const parseReadingDate = (timestamp: Timestamp | Date | string | unknown) => {
    if (timestamp instanceof Timestamp) return timestamp.toDate();
    if (timestamp instanceof Date) return timestamp;
    return new Date(String(timestamp));
  };

  const oxygenTrendData = useMemo(() => {
    return [...readings]
      .sort(
        (a, b) =>
          parseReadingDate(a.timestamp).getTime() -
          parseReadingDate(b.timestamp).getTime()
      )
      .slice(-20)
      .map((reading) => ({
        time: parseReadingDate(reading.timestamp).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        oxygen: reading.oxygenLevelPercentage,
        pressure: reading.pressurePsi,
      }));
  }, [readings]);

  const weeklyUsage = useMemo(() => {
    const buckets = new Map<string, { totalPressure: number; count: number }>();
    readings.forEach((reading) => {
      const dayKey = parseReadingDate(reading.timestamp).toLocaleDateString();
      const current = buckets.get(dayKey) || { totalPressure: 0, count: 0 };
      current.totalPressure += reading.pressurePsi;
      current.count += 1;
      buckets.set(dayKey, current);
    });

    return Array.from(buckets.entries())
      .map(([day, data]) => ({
        day,
        avgPressure: Math.round(data.totalPressure / data.count),
      }))
      .slice(-7);
  }, [readings]);

  const departmentConsumption = useMemo(() => {
    const consumption = new Map<string, number>();
    runtimeCylinders.forEach(c => {
      const location = c.location || "Unknown Dept";
      const totalPsi = c.pressurePsi; // Use LIVE PRESSURE
      consumption.set(location, (consumption.get(location) || 0) + totalPsi);
    });

    return Array.from(consumption.entries()).map(([name, pressure]) => ({
      name,
      pressure,
    })).sort((a,b) => b.pressure - a.pressure);
  }, [runtimeCylinders]);

  const departmentColors = ["hsl(210, 85%, 35%)", "hsl(158, 64%, 42%)", "hsl(38, 92%, 50%)", "hsl(190, 90%, 45%)"];

  // Calculate statistics from runtime cylinders
  const cylinderStats = [
    {
      name: t.normal,
      value: runtimeCylinders.filter((c) => c.currentStatus === "active").length,
      color: "hsl(158, 64%, 42%)",
    },
    {
      name: "Maintenance",
      value: runtimeCylinders.filter((c) => c.currentStatus === "maintenance").length,
      color: "hsl(38, 92%, 50%)",
    },
    {
      name: t.inactive,
      value: runtimeCylinders.filter((c) => c.currentStatus === "inactive").length,
      color: "hsl(0, 72%, 51%)",
    },
  ];

  const filteredCylinders =
    selectedWard === "all"
      ? runtimeCylinders
      : runtimeCylinders.filter((c) =>
          c.location?.toLowerCase().includes(selectedWard.toLowerCase())
        );

  const getDepletionEta = (pressure: number) => {
    // Arbitrary consumption rate: 15 PSI per hour
    const CONSUMPTION_RATE = 15;
    if (pressure <= 0) return "Depleted";
    const hoursLeft = Math.floor(pressure / CONSUMPTION_RATE);
    if (hoursLeft > 24) return "> 24h";
    if (hoursLeft < 1) return "< 1h (Critical)";
    return `${hoursLeft}h remaining`;
  };

  const criticalCylindersCount = runtimeCylinders.filter((c) => c.pressurePsi < 300).length;
  const lowCylindersCount = runtimeCylinders.filter((c) => c.pressurePsi >= 300 && c.pressurePsi < 800).length;
  const healthyCylindersCount = runtimeCylinders.filter((c) => c.pressurePsi >= 800).length;

  const criticalCylinders = runtimeCylinders.filter((cylinder) => cylinder.needsReplacement || cylinder.pressurePsi < 300);

  useEffect(() => {
    if (criticalCylinders.length === 0) return;
    const showPopup = () => {
      const target = criticalCylinders[0];
      toast.error(
        `Replace now: ${target.serialNumber} at ${target.pressurePsi} PSI`,
        {
          duration: 8000,
          action: {
            label: "Replace now",
            onClick: () => {
              setTargetCylinderId(target.id);
              setReplaceOpen(true);
            },
          },
        }
      );
    };

    showPopup();
    const intervalId = setInterval(showPopup, 9000);
    return () => clearInterval(intervalId);
  }, [criticalCylinders]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "text-accent";
      case "maintenance": return "text-warning";
      case "inactive": return "text-destructive";
      default: return "text-muted-foreground";
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case "active": return "bg-accent/10";
      case "maintenance": return "bg-warning/10";
      case "inactive": return "bg-destructive/10";
      default: return "bg-muted";
    }
  };

  const getPressureColor = (pressure: number) => {
    if (pressure < 300) return "text-destructive font-bold";
    if (pressure < 800) return "text-warning font-semibold";
    return "text-accent";
  };

  const handleReplaceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCylinderId) return;
    await cylinderRuntimeSimulation.replaceCylinder(facilityId, {
      cylinderId: targetCylinderId,
      staffName: replaceForm.staffName,
      newSerialNumber: replaceForm.newSerialNumber,
      newLocation: replaceForm.newLocation,
      newCapacityLitres: Number(replaceForm.newCapacityLitres) || 2000,
      notes: replaceForm.notes,
    });
    setReplaceOpen(false);
    setReplaceForm({
      staffName: "",
      newSerialNumber: "",
      newLocation: "",
      newCapacityLitres: "2000",
      notes: "",
    });
    toast.success("Cylinder replaced and simulation reset to full pressure.");
  };

  const targetCylinder = runtimeCylinders.find(
    (cylinder) => cylinder.id === targetCylinderId
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <DashboardNavbar />
      <main className={`flex-1 pt-16 lg:pt-20 flex transition-all duration-500 ease-in-out`}>
        <div className={`${notificationHistoryOpen ? 'w-full lg:w-[60%]' : 'w-full'} transition-all duration-500 ease-in-out overflow-hidden`}>
          {/* Main Dashboard Content */}
        {/* Header */}
        <section className="py-8 bg-secondary/30 border-b border-border/50 backdrop-blur-md sticky top-0 md:top-16 z-10 transition-all duration-300">
          <div className="container-section">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-primary via-cyan-500 to-accent animate-fade-in-up">
                  {t.monitoringDashboard}
                </h1>
                <p className="text-muted-foreground flex items-center gap-2 animate-fade-in-up animation-delay-200">
                  <span className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse shadow-[0_0_8px_rgba(31,214,146,0.8)]" />
                  {t.liveMonitoringActive}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 animate-fade-in-up animation-delay-400">
                <Button variant="outline" size="sm" onClick={() => document.getElementById("cylinder-status")?.scrollIntoView({ behavior: "smooth" })}>
                  <Filter className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">{t.filters}</span>
                </Button>
                <Button variant="outline" size="sm" onClick={() => window.location.reload()} disabled={readingsLoading || cylindersLoading}>
                  <RefreshCw className={`w-4 h-4 sm:mr-2 ${readingsLoading ? "animate-spin" : ""}`} /><span className="hidden sm:inline">{t.refresh}</span>
                </Button>
                 <Button variant="default" size="sm" onClick={() => navigate("/add-record")}>
                  <Bell className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">{t.addReading}</span>
                </Button>
                <Button variant="outline" size="sm" onClick={() => {
                  if (confirm("Reset dashboard data? This will clear all local mock data.")) {
                    cylinderRuntimeSimulation.clearLocalData();
                    clearLocalRuntimeData();
                    window.location.reload();
                  }
                }}>
                  {t.resetData}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setNotificationHistoryOpen(!notificationHistoryOpen)}>
                  <Bell className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">{t.notificationHistory}</span>
                </Button>
                <Button variant="outline" size="sm" onClick={() => setHistoryOpen(true)}>
                  {t.viewHistory}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setDemoTourOpen(true)} className="gap-1.5 border-primary/30 text-primary hover:bg-primary/5">
                  <Sparkles className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">{t.exploreFeatures}</span>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="py-8">
          <div className="container-section space-y-8">
            {/* Alerts System */}
            <AlertSystem facilityId={facilityId} />

            {/* Show Welcome screen only if both readings AND cylinders are empty */}
            {readings.length === 0 && runtimeCylinders.length === 0 && !readingsLoading ? (
              <div className="py-20 flex flex-col items-center justify-center text-center space-y-8 animate-fade-in">
                <div className="relative">
                  <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-2xl animate-pulse">
                    <Activity className="w-16 h-16 text-white" />
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-accent border-4 border-background flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-white" />
                  </div>
                </div>
                
                <div className="max-w-md space-y-4">
                  <h2 className="text-4xl font-extrabold tracking-tight">{t.welcomeToO2Monitor}</h2>
                  <p className="text-xl text-muted-foreground leading-relaxed">
                    {t.welcomeDesc}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Button 
                    size="lg" 
                    onClick={() => navigate("/add-record")}
                    className="h-14 px-10 text-lg font-bold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
                  >
                    {t.addFirstReading}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg"
                    className="h-14 px-8"
                    onClick={() => setDemoTourOpen(true)}
                  >
                    {t.exploreFeatures}
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12 max-w-4xl w-full">
                   {[
                     { title: t.liveTracking, desc: t.liveTrackingDesc, icon: Activity },
                     { title: t.smartAlerts, desc: t.smartAlertsDesc, icon: AlertTriangle },
                     { title: t.fullAudit, desc: t.fullAuditDesc, icon: Clock }
                   ].map((item, i) => (
                     <div key={i} className="p-6 glass-card border-none bg-secondary/20 rounded-2xl flex flex-col items-center text-center">
                       <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 text-primary">
                         <item.icon className="w-6 h-6" />
                       </div>
                       <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                       <p className="text-sm text-muted-foreground">{item.desc}</p>
                     </div>
                   ))}
                </div>
              </div>
            ) : (
              <>
            {/* {t.criticalOxygenAlertPanel} */}
            <div className="bg-destructive/10 border-2 border-destructive/40 rounded-xl p-4 sm:p-6 shadow-lg shadow-destructive/10 animate-fade-in-up flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-destructive tracking-widest uppercase mb-1 flex items-center gap-2">
                  <AlertTriangle className="w-6 h-6 animate-pulse" /> {t.criticalOxygenAlertPanel}
                </h2>
                <p className="text-destructive/80 font-medium text-sm">{t.immediateAttentionRequired}</p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <div className="text-center px-2 sm:px-4">
                  <p className="text-5xl font-black text-destructive">{criticalCylindersCount}</p>
                  <p className="text-xs font-bold text-destructive uppercase tracking-widest mt-1">{t.criticalCylindersLabel}</p>
                </div>
                <div className="w-px h-16 bg-destructive/20 hidden md:block"></div>
                <div className="text-center px-4">
                  <p className="text-5xl font-black text-warning">{lowCylindersCount}</p>
                  <p className="text-xs font-bold text-warning uppercase tracking-widest mt-1">{t.lowCylindersLabel}</p>
                </div>
                <div className="w-px h-16 bg-border hidden md:block"></div>
                <div className="text-center px-4">
                  <p className="text-5xl font-black text-muted-foreground">{runtimeCylinders.filter(c => c.currentStatus === "maintenance").length}</p>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">{t.maintenanceLabel}</p>
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {[
                {
                  label: t.totalCylinders,
                  value: runtimeCylinders.length.toString(),
                  icon: Activity,
                  change: `${runtimeCylinders.filter((c) => c.currentStatus === "active").length} ${t.activeStat}`,
                  color: "text-primary",
                },
                {
                  label: t.activeStatus,
                  value: runtimeCylinders.filter((c) => c.currentStatus === "active").length.toString(),
                  icon: CheckCircle2,
                  change: `${runtimeCylinders.length > 0 ? Math.round((runtimeCylinders.filter((c) => c.currentStatus === "active").length / runtimeCylinders.length) * 100) : 0}%`,
                  color: "text-accent",
                },
                {
                  label: t.maintenance,
                  value: runtimeCylinders.filter((c) => c.currentStatus === "maintenance").length.toString(),
                  icon: AlertTriangle,
                  change: t.needsAttention,
                  color: "text-warning",
                },
                {
                  label: t.unreadAlerts,
                  value: alerts.length.toString(),
                  icon: Bell,
                  change: alerts.filter((a) => a.type === "critical").length > 0 ? t.criticalAlertsExcl : t.allGood,
                  color: alerts.length > 0 ? "text-destructive" : "text-accent",
                },
              ].map((stat, index) => (
                <div 
                  key={index} 
                  className={`p-6 glass-card relative overflow-hidden group animate-fade-in-up`}
                  style={{ animationDelay: `${index * 150}ms` }}
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity duration-500">
                    <stat.icon className={`w-24 h-24 ${stat.color} transform rotate-12 group-hover:rotate-0 transition-transform duration-500`} />
                  </div>
                  <div className="flex items-start justify-between mb-4 relative z-10">
                    <div
                      className={`w-12 h-12 rounded-xl backdrop-blur-md ${
                        stat.color === "text-primary"
                          ? "bg-primary/10"
                          : stat.color === "text-accent"
                          ? "bg-accent/10"
                          : stat.color === "text-warning"
                          ? "bg-warning/10"
                          : "bg-destructive/10"
                      } flex items-center justify-center`}
                    >
                      <stat.icon className={`w-6 h-6 ${stat.color}`} />
                    </div>
                  </div>
                  <p className="text-3xl font-bold mb-1">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className={`text-xs mt-2 ${stat.color}`}>{stat.change}</p>
                </div>
              ))}
            </div>

            {/* Cylinders Table & Alerts */}
            <div id="cylinder-status" className="grid lg:grid-cols-3 gap-6 animate-fade-in-up animation-delay-600">
              {/* Cylinders List */}
              <div className="lg:col-span-2 p-6 glass-card flex flex-col">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
                  <div>
                    <h3 className="text-lg font-semibold">{t.cylinderStatus}</h3>
                    <p className="text-sm text-muted-foreground">{t.realtimeMonitoring}</p>
                  </div>
                  <select
                    className="px-2 sm:px-4 py-2 rounded-lg bg-muted border border-border text-sm w-full sm:w-auto"
                    value={selectedWard}
                    onChange={(e) => setSelectedWard(e.target.value)}
                  >
                    <option value="all">{t.allWards}</option>
                    <option value="icu">ICU</option>
                    <option value="emergency">Emergency</option>
                    <option value="surgery">Surgery</option>
                    <option value="pediatrics">Pediatrics</option>
                  </select>
                </div>

                <div className="overflow-x-auto -mx-2 px-2">
                  {cylindersLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : filteredCylinders.length > 0 ? (
                    <table className="w-full min-w-[500px]">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">{t.idLabel}</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">{t.location}</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">{t.pressure}</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">{t.eta}</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">{t.status}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCylinders.map((cylinder) => (
                          <tr
                            key={cylinder.id}
                            className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                          >
                            <td className="py-3 px-4 font-medium">{cylinder.serialNumber}</td>
                            <td className="py-3 px-4">
                              <span className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-muted-foreground" />
                                {cylinder.location || "Unknown"}
                              </span>
                            </td>
                            <td className={`py-3 px-4 ${getPressureColor(cylinder.pressurePsi)}`}>
                              {cylinder.pressurePsi} PSI
                            </td>
                            <td className="py-3 px-4">
                              <span className="flex items-center gap-2 text-muted-foreground text-sm">
                                <Clock className="w-4 h-4" />
                                {getDepletionEta(cylinder.pressurePsi)}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusBg(
                                  cylinder.currentStatus
                                )} ${getStatusColor(cylinder.currentStatus)}`}
                              >
                                {cylinder.currentStatus === "active" && <CheckCircle2 className="w-3 h-3" />}
                                {cylinder.currentStatus === "maintenance" && <AlertTriangle className="w-3 h-3" />}
                                {cylinder.currentStatus === "inactive" && <Bell className="w-3 h-3" />}
                                {cylinder.currentStatus === "active" ? t.active : cylinder.currentStatus === "maintenance" ? t.maintenance : t.inactive}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      {t.noCylindersFound}
                    </div>
                  )}
                </div>
              </div>

              {/* Visual Status + Recent Alerts */}
              <div className="p-6 glass-card space-y-6 flex flex-col">
                <div>
                  <h3 className="text-lg font-semibold mb-2">{t.cylinderStatus}</h3>
                  <p className="text-sm text-muted-foreground">Current status overview</p>
                  <div className="h-44 mt-4">
                    {cylindersLoading ? (
                      <div className="flex items-center justify-center h-full">
                        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={cylinderStats}
                            cx="50%"
                            cy="50%"
                            innerRadius={42}
                            outerRadius={62}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {cylinderStats.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                  <div className="flex flex-wrap justify-center gap-3 mt-3">
                    {cylinderStats.map((item, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        {item.name}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">{t.activeAlertsLabel}</h3>
                  </div>
                  <div className="space-y-4">
                    {alerts.length > 0 ? (
                      alerts.slice(0, 5).map((alert) => (
                        <div
                          key={alert.id}
                          className={`p-4 rounded-lg ${
                            alert.type === "critical"
                              ? "bg-destructive/10 border border-destructive/20"
                              : alert.type === "warning"
                              ? "bg-warning/10 border border-warning/20"
                              : "bg-muted/50 border border-border"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                alert.type === "critical"
                                  ? "bg-destructive/20"
                                  : alert.type === "warning"
                                  ? "bg-warning/20"
                                  : "bg-accent/20"
                              }`}
                            >
                              {alert.type === "critical" && (
                                <Bell className="w-4 h-4 text-destructive" />
                              )}
                              {alert.type === "warning" && (
                                <AlertTriangle className="w-4 h-4 text-warning" />
                              )}
                              {alert.type === "info" && (
                                <CheckCircle2 className="w-4 h-4 text-accent" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{alert.message}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {alert.timestamp instanceof Timestamp
                                  ? alert.timestamp.toDate().toLocaleTimeString()
                                  : alert.timestamp instanceof Date
                                  ? alert.timestamp.toLocaleTimeString()
                                  : String(alert.timestamp)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        {t.noAlerts}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

              {/* Hospital Map View */}
              <div className="lg:col-span-2 p-6 glass-card animate-fade-in-up animation-delay-600">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-semibold">{t.hospitalMapView}</h3>
                    <p className="text-sm text-muted-foreground">{t.visualLayoutDesc}</p>
                  </div>
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  {["ICU", "Emergency", "Surgery", "Ward"].map((dept) => {
                    const deptCylinders = runtimeCylinders.filter(c => 
                      c.location?.toLowerCase().includes(dept.toLowerCase())
                    );
                    const isCritical = deptCylinders.some(c => c.pressurePsi < 300);
                    const isLow = deptCylinders.some(c => c.pressurePsi >= 300 && c.pressurePsi < 800);
                    
                    let bgStatus = "bg-accent/5 border-accent/20";
                    let iconStatus = "text-accent";
                    if (isCritical) {
                      bgStatus = "bg-destructive/10 border-destructive/30";
                      iconStatus = "text-destructive animate-pulse";
                    } else if (isLow) {
                      bgStatus = "bg-warning/10 border-warning/30";
                      iconStatus = "text-warning";
                    }

                    return (
                      <div key={dept} className={`p-4 rounded-xl border ${bgStatus} transition-colors`}>
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold">{dept}</h4>
                          <Activity className={`w-4 h-4 ${iconStatus}`} />
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {deptCylinders.length > 0 ? (
                            deptCylinders.map(c => (
                              <div 
                                key={c.id} 
                                title={`${c.serialNumber}: ${c.pressurePsi} PSI`}
                                className={`w-3 h-3 rounded-full ${
                                  c.pressurePsi < 300 ? "bg-destructive animate-pulse" :
                                  c.pressurePsi < 800 ? "bg-warning" : "bg-accent"
                                }`}
                              />
                            ))
                          ) : (
                            <span className="text-xs text-muted-foreground">No cylinders</span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-3">
                          Total: {deptCylinders.length}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Refill Recommendations */}
              <div className="p-6 glass-card animate-fade-in-up animation-delay-600">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-semibold">{t.refillRequired}</h3>
                    <p className="text-sm text-muted-foreground">{t.priorityRecommendations}</p>
                  </div>
                  <TrendingUp className="w-5 h-5 text-warning" />
                </div>
                
                <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                  {runtimeCylinders.filter(c => c.pressurePsi < 800).sort((a,b) => a.pressurePsi - b.pressurePsi).map(c => (
                    <div key={c.id} className="p-3 rounded-lg border border-border bg-background/50 flex justify-between items-center group hover:bg-muted/50 transition-colors">
                      <div>
                        <p className="font-semibold text-sm group-hover:text-primary transition-colors">{c.serialNumber}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" /> {c.location || "Unknown"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-bold ${c.pressurePsi < 300 ? 'text-destructive' : 'text-warning'}`}>
                          {c.pressurePsi} PSI
                        </p>
                        <p className="text-xs text-muted-foreground text-[10px] uppercase font-semibold mt-0.5">
                          {c.pressurePsi < 300 ? t.highPriority : t.mediumPriority}
                        </p>
                      </div>
                    </div>
                  ))}
                  {runtimeCylinders.filter(c => c.pressurePsi < 800).length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      {t.noRefillsRequired}
                    </div>
                  )}
                </div>
              </div>

            <div className="grid lg:grid-cols-2 gap-6 animate-fade-in-up animation-delay-600">
              {/* Current Usage Trend */}
              <div className="p-6 glass-card">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold">{t.currentUsageTrend}</h3>
                  <p className="text-sm text-muted-foreground">{t.sevenDayAverage}</p>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-primary" /> Trend
                  </span>
                </div>
              </div>
              <div className="h-64">
                {readingsLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                  </div>
                ) : oxygenTrendData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={oxygenTrendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} domain={[0, 100]} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="oxygen"
                        stroke="hsl(var(--primary))"
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    {t.noAlerts}
                  </div>
                )}
              </div>
            </div>

            {/* Critical Dashboard Action List */}
            <div className="p-6 glass-card border-none bg-gradient-to-b from-card to-card/50 shadow-xl animate-fade-in-up animation-delay-600">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-destructive" /> {t.criticalActionBoard}
              </h3>
              
              <div className="space-y-6">
                {/* 1. {t.criticalCylinderList} */}
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
                    {t.criticalCylinderList}
                  </h4>
                  <div className="space-y-2">
                    {criticalCylinders.length > 0 ? criticalCylinders.map(c => (
                      <div key={c.id} className="bg-destructive/10 border border-destructive/20 p-3 rounded-lg flex justify-between items-center">
                        <div>
                          <p className="font-bold text-destructive">{c.serialNumber}</p>
                          <p className="text-xs text-muted-foreground">Location: {c.location}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-destructive">{c.pressurePsi} PSI</p>
                          <p className="text-[10px] uppercase font-bold text-destructive animate-pulse mt-0.5">STATUS: CRITICAL</p>
                        </div>
                      </div>
                    )) : (
                      <div className="bg-muted p-3 rounded-lg text-sm text-center text-muted-foreground">{t.noCritical}</div>
                    )}
                  </div>
                </div>

                {/* 2. {t.depletionPrediction}s */}
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Clock className="w-3 h-3" />
                    {t.depletionPrediction}
                  </h4>
                  <div className="space-y-2">
                    {runtimeCylinders.filter(c => c.pressurePsi < 800).sort((a,b) => a.pressurePsi - b.pressurePsi).slice(0,2).map(c => (
                      <div key={c.id} className="bg-warning/10 border border-warning/20 p-3 rounded-lg flex justify-between items-center">
                        <p className="font-bold text-warning">{c.location} Cylinder <span className="font-normal opacity-75 text-xs">({c.serialNumber})</span></p>
                        <p className="text-sm font-bold text-warning flex items-center gap-1">
                          <Clock className="w-3 h-3"/> {getDepletionEta(c.pressurePsi)}
                        </p>
                      </div>
                    ))}
                    {runtimeCylinders.filter(c => c.pressurePsi < 800).length === 0 && (
                      <div className="bg-muted p-3 rounded-lg text-sm text-center text-muted-foreground">{t.noImminentDepletion}</div>
                    )}
                  </div>
                </div>

                {/* 3. {t.activeAlertsLabel} */}
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Bell className="w-3 h-3" />
                    {t.activeAlertsLabel}
                  </h4>
                  <div className="space-y-2">
                    {alerts.slice(0, 2).map((alert) => (
                      <div key={alert.id} className="text-sm bg-background border border-border p-3 rounded-lg flex items-start gap-2">
                        {alert.type === "critical" ? <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" /> : <Bell className="w-4 h-4 text-warning shrink-0 mt-0.5" />}
                        <p className="font-medium text-muted-foreground">{alert.message.split('.')[0]}</p>
                      </div>
                    ))}
                    {alerts.length === 0 && (
                      <div className="bg-muted p-3 rounded-lg text-sm text-center text-muted-foreground">{t.noActiveAlerts}</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  </section>

  {showAlertSettings && (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-card p-6 rounded-xl w-full max-w-md border border-border shadow-2xl animate-in fade-in zoom-in duration-300">
        <h3 className="text-xl font-bold mb-4">Alert Settings</h3>
        <div className="space-y-4 mb-6">
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="w-5 h-5 rounded border border-primary flex items-center justify-center group-hover:bg-primary/10 transition-colors">
              <input type="checkbox" defaultChecked className="hidden" />
              <div className="w-3 h-3 bg-primary rounded-sm" />
            </div>
            <span className="font-medium">Enable Critical Alerts</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="w-5 h-5 rounded border border-primary flex items-center justify-center group-hover:bg-primary/10 transition-colors">
              <input type="checkbox" defaultChecked className="hidden" />
              <div className="w-3 h-3 bg-primary rounded-sm" />
            </div>
            <span className="font-medium">Enable Warning Alerts</span>
          </label>
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setShowAlertSettings(false)}>
            Cancel
          </Button>
          <Button onClick={() => setShowAlertSettings(false)} className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-8">
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  )}

        <Dialog open={replaceOpen} onOpenChange={setReplaceOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                <RefreshCw className="w-6 h-6 text-primary" /> Replace Cylinder
              </DialogTitle>
              <DialogDescription className="text-base">
                {targetCylinder
                  ? `Replacing ${targetCylinder.serialNumber} currently at ${targetCylinder.pressurePsi} PSI.`
                  : "Enter the details of the new cylinder being installed."}
              </DialogDescription>
            </DialogHeader>
            <form className="space-y-4 py-4" onSubmit={handleReplaceSubmit}>
              <div className="space-y-2">
                <Label htmlFor="staffName" className="font-bold">Authorized Staff Name</Label>
                <Input
                  id="staffName"
                  placeholder="e.g. Dr. Smith"
                  value={replaceForm.staffName}
                  onChange={(e) =>
                    setReplaceForm((prev) => ({ ...prev, staffName: e.target.value }))
                  }
                  className="h-11 border-primary/20 focus:border-primary"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="newSerialNumber" className="font-bold">New Serial Number</Label>
                  <Input
                    id="newSerialNumber"
                    placeholder="SIM-XXXX"
                    value={replaceForm.newSerialNumber}
                    onChange={(e) =>
                      setReplaceForm((prev) => ({ ...prev, newSerialNumber: e.target.value }))
                    }
                    className="h-11 border-primary/20 focus:border-primary"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newLocation" className="font-bold">New Location</Label>
                  <Input
                    id="newLocation"
                    placeholder="ICU / Ward"
                    value={replaceForm.newLocation}
                    onChange={(e) =>
                      setReplaceForm((prev) => ({ ...prev, newLocation: e.target.value }))
                    }
                    className="h-11 border-primary/20 focus:border-primary"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="newCapacityLitres" className="font-bold">Cylinder Capacity (PSI)</Label>
                <Input
                  id="newCapacityLitres"
                  type="number"
                  min="500"
                  value={replaceForm.newCapacityLitres}
                  onChange={(e) =>
                    setReplaceForm((prev) => ({
                      ...prev,
                      newCapacityLitres: e.target.value,
                    }))
                  }
                  className="h-11 border-primary/20 focus:border-primary"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes" className="font-bold">Additional Notes</Label>
                <Input
                  id="notes"
                  placeholder="Reason for replacement..."
                  value={replaceForm.notes}
                  onChange={(e) =>
                    setReplaceForm((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  className="h-11 border-primary/20 focus:border-primary"
                />
              </div>
              <DialogFooter className="mt-8">
                <Button type="button" variant="outline" onClick={() => setReplaceOpen(false)} className="h-11 px-6">
                  Cancel
                </Button>
                <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground font-black h-11 px-8">
                  Confirm Replacement
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                <Clock className="w-6 h-6 text-primary" /> {t.replacementHistoryAuditLog}
              </DialogTitle>
              <DialogDescription>
                Comprehensive record of all oxygen cylinder replacements per facility guidelines.
              </DialogDescription>
            </DialogHeader>
            <div className="max-h-[60vh] overflow-y-auto space-y-4 pr-2 mt-4 custom-scrollbar">
              {replacementHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 opacity-40">
                  <Activity className="w-16 h-16 mb-4" />
                  <p className="text-lg font-bold">{t.noHistoricalData}</p>
                </div>
              ) : (
                replacementHistory.map((item) => (
                  <div key={item.id} className="border border-border/60 rounded-2xl p-5 bg-secondary/5 hover:bg-secondary/10 hover:border-primary/20 transition-all duration-300">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <CheckCircle2 className="w-4 h-4 text-accent" />
                          <span className="font-black text-sm uppercase tracking-tighter">{t.successfulSwap}</span>
                        </div>
                        <p className="text-xl font-bold">
                          {item.oldSerialNumber} {"->"} <span className="text-primary">{item.newSerialNumber}</span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-muted-foreground uppercase opacity-70 mb-1">{t.replacedAtLabel}</p>
                        <p className="text-sm font-semibold">{new Date(item.replacedAt).toLocaleString()}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-border/50 pt-4">
                      <div>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{t.staffLabel}</p>
                        <p className="text-sm font-bold flex items-center gap-1.5"><Activity className="w-3 h-3 text-primary"/> {item.staffName}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Location</p>
                        <p className="text-sm font-bold flex items-center gap-1.5"><MapPin className="w-3 h-3 text-primary"/> {item.newLocation}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{t.oldReadingLabel}</p>
                        <p className="text-sm font-bold text-destructive">{item.oldPressurePsi} PSI</p>
                      </div>
                    </div>
                    {item.notes && (
                      <div className="mt-4 p-3 rounded-lg bg-background/50 border border-border/50 italic text-xs text-muted-foreground">
                        "{item.notes}"
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Notification History Sidebar (40%) */}
      <aside 
        className={`fixed top-16 md:top-20 right-0 h-[calc(100vh-4rem)] md:h-[calc(100vh-5rem)] border-l border-border bg-card/80 backdrop-blur-xl z-20 transition-all duration-500 ease-in-out ${
          notificationHistoryOpen ? 'w-full sm:w-[85%] md:w-[40%] translate-x-0' : 'w-0 translate-x-full'
        } overflow-hidden`}
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-border flex items-center justify-between bg-secondary/20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Bell className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{t.notificationHistory}</h2>
                <p className="text-sm text-muted-foreground">{allAlerts.length} {t.totalNotificationsLabel}</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setNotificationHistoryOpen(false)}
              className="rounded-full hover:bg-destructive/10 hover:text-destructive"
            >
              <RefreshCw className="w-5 h-5 rotate-45" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {allAlerts.length > 0 ? (
              allAlerts.map((alert, index) => (
                <div 
                  key={alert.id}
                  className={`p-5 rounded-2xl border transition-all duration-300 hover:shadow-lg animate-fade-in-up ${
                    alert.type === "critical"
                      ? "bg-destructive/5 border-destructive/20 hover:border-destructive/40"
                      : alert.type === "warning"
                      ? "bg-warning/5 border-warning/20 hover:border-warning/40"
                      : "bg-muted/30 border-border hover:border-primary/30"
                  }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                      alert.type === "critical"
                        ? "bg-destructive/20 border border-destructive/30"
                        : alert.type === "warning"
                        ? "bg-warning/20 border border-warning/30"
                        : "bg-primary/20 border border-primary/30"
                    }`}>
                      {alert.type === "critical" && <Bell className="w-6 h-6 text-destructive animate-pulse" />}
                      {alert.type === "warning" && <AlertTriangle className="w-6 h-6 text-warning" />}
                      {alert.type === "info" && <CheckCircle2 className="w-6 h-6 text-primary" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${
                          alert.type === "critical" ? "bg-destructive/20 text-destructive" :
                          alert.type === "warning" ? "bg-warning/20 text-warning" : "bg-primary/20 text-primary"
                        }`}>
                          {alert.type}
                        </span>
                        <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {parseReadingDate(alert.timestamp).toLocaleString([], {
                            dateStyle: 'short',
                            timeStyle: 'short'
                          })}
                        </span>
                      </div>
                      <p className="text-sm font-semibold leading-relaxed text-foreground/90">{alert.message}</p>
                      {alert.actionRequired && (
                        <Button 
                          variant="link" 
                          size="sm" 
                          className="p-0 h-auto mt-2 text-primary font-bold hover:no-underline flex items-center gap-1"
                          onClick={() => {
                            if (alert.cylinderId) {
                                setTargetCylinderId(alert.cylinderId);
                                setReplaceOpen(true);
                            }
                          }}
                        >
                          Proceed to Action {"->"}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
                <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-4">
                  <Bell className="w-10 h-10" />
                </div>
                <h3 className="text-lg font-bold">{t.noNotificationsYet}</h3>
                <p className="text-sm max-w-[200px] mt-2">{t.allActivitiesAppearHere}</p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </main>
    <Footer />
  {/* Demo Tour Modal */}
  <DemoTour open={demoTourOpen} onClose={() => setDemoTourOpen(false)} />
  </div>
);
};

export default Dashboard;

