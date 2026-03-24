import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Wifi,
  Activity,
  Bell,
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  X,
  CheckCircle2,
  Gauge,
  MapPin,
  AlertTriangle,
  ClipboardList,
  BarChart2,
  Smartphone,
  Cpu,
  Radio,
  Database,
  Monitor,
} from "lucide-react";

interface DemoTourProps {
  open: boolean;
  onClose: () => void;
}

const steps = [
  {
    id: 1,
    icon: Cpu,
    color: "from-blue-500 to-cyan-500",
    badge: "Step 1 of 7",
    title: "IoT Sensor on the Cylinder",
    subtitle: "Where it all begins",
    description:
      "A small IoT sensor is physically attached to each oxygen cylinder. This sensor continuously reads two key values — the pressure inside the cylinder (in PSI) and the estimated oxygen level (in %).",
    visual: (
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          {/* Cylinder shape */}
          <div className="w-20 h-36 rounded-2xl bg-gradient-to-b from-slate-300 to-slate-400 border-4 border-slate-500 shadow-xl flex flex-col items-center justify-end pb-3 relative">
            {/* Fill level */}
            <div className="absolute bottom-0 left-0 right-0 h-3/4 bg-gradient-to-t from-blue-400/60 to-blue-200/30 rounded-b-xl" />
            <div className="relative z-10 text-xs font-bold text-slate-700">O₂</div>
          </div>
          {/* Sensor attached */}
          <div className="absolute -right-3 top-4 w-8 h-8 rounded-lg bg-green-500 border-2 border-green-700 shadow-lg flex items-center justify-center animate-pulse">
            <Cpu className="w-4 h-4 text-white" />
          </div>
          {/* Signal waves */}
          <div className="absolute -right-8 top-5 flex flex-col gap-0.5 opacity-70">
            <div className="w-3 h-0.5 bg-green-400 rounded animate-ping" style={{ animationDelay: "0ms" }} />
            <div className="w-5 h-0.5 bg-green-400 rounded animate-ping" style={{ animationDelay: "200ms" }} />
            <div className="w-7 h-0.5 bg-green-400 rounded animate-ping" style={{ animationDelay: "400ms" }} />
          </div>
        </div>
        <div className="flex gap-4 text-center">
          <div className="px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-muted-foreground">Pressure</p>
            <p className="text-lg font-black text-blue-600">1450 PSI</p>
          </div>
          <div className="px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-xs text-muted-foreground">O₂ Level</p>
            <p className="text-lg font-black text-green-600">72%</p>
          </div>
        </div>
      </div>
    ),
    points: [
      "Sensor clips onto the cylinder valve — no wiring needed",
      "Reads pressure in PSI every few seconds",
      "Battery-powered, lasts months on a single charge",
    ],
  },
  {
    id: 2,
    icon: Radio,
    color: "from-violet-500 to-purple-600",
    badge: "Step 2 of 7",
    title: "Data Sent Over Wi-Fi / Network",
    subtitle: "Wireless transmission",
    description:
      "The IoT sensor sends the readings wirelessly to the hospital's local network. Think of it like your phone automatically syncing photos to the cloud — it happens silently in the background without any manual work.",
    visual: (
      <div className="flex items-center justify-center gap-4">
        {/* Cylinder + sensor */}
        <div className="flex flex-col items-center gap-1">
          <div className="w-10 h-16 rounded-xl bg-gradient-to-b from-slate-300 to-slate-400 border-2 border-slate-500 shadow flex items-center justify-center">
            <span className="text-xs font-bold text-slate-600">O₂</span>
          </div>
          <div className="w-6 h-6 rounded bg-green-500 flex items-center justify-center">
            <Cpu className="w-3 h-3 text-white" />
          </div>
          <p className="text-[10px] text-muted-foreground">Cylinder</p>
        </div>

        {/* Signal lines */}
        <div className="flex flex-col items-center gap-1">
          <Wifi className="w-5 h-5 text-violet-500 animate-pulse" />
          <div className="flex gap-1">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="w-5 h-0.5 bg-violet-400 rounded-full animate-pulse"
                style={{ animationDelay: `${i * 150}ms` }}
              />
            ))}
          </div>
          <p className="text-[10px] text-muted-foreground">Wi-Fi</p>
        </div>

        {/* Router */}
        <div className="flex flex-col items-center gap-1">
          <div className="w-12 h-10 rounded-lg bg-violet-100 border-2 border-violet-300 flex items-center justify-center">
            <Radio className="w-5 h-5 text-violet-600" />
          </div>
          <p className="text-[10px] text-muted-foreground">Hospital</p>
          <p className="text-[10px] text-muted-foreground">Router</p>
        </div>

        {/* Arrow */}
        <ChevronRight className="w-5 h-5 text-muted-foreground" />

        {/* Server */}
        <div className="flex flex-col items-center gap-1">
          <div className="w-12 h-10 rounded-lg bg-blue-100 border-2 border-blue-300 flex items-center justify-center">
            <Database className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-[10px] text-muted-foreground">Server /</p>
          <p className="text-[10px] text-muted-foreground">Cloud</p>
        </div>
      </div>
    ),
    points: [
      "Uses your hospital's existing Wi-Fi — no extra cabling",
      "Data sent every 10 seconds automatically",
      "Works even in areas with weak signal using buffering",
    ],
  },
  {
    id: 3,
    icon: Database,
    color: "from-orange-500 to-amber-500",
    badge: "Step 3 of 7",
    title: "Data Stored Securely",
    subtitle: "Your readings are saved in real time",
    description:
      "Every reading from every cylinder is saved securely in a cloud database. This creates a full history so you can always look back and see exactly what happened — which cylinder was low, when it was replaced, and who did it.",
    visual: (
      <div className="w-full max-w-xs mx-auto space-y-2">
        {[
          { serial: "CYL-ICU-01", location: "ICU", psi: 1450, o2: 72, time: "12:31 PM", status: "normal" },
          { serial: "CYL-WARD-03", location: "Ward B", psi: 620, o2: 31, time: "12:30 PM", status: "warning" },
          { serial: "CYL-ER-02", location: "Emergency", psi: 210, o2: 10, time: "12:29 PM", status: "critical" },
        ].map((row) => (
          <div
            key={row.serial}
            className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs ${
              row.status === "critical"
                ? "bg-red-50 border-red-200"
                : row.status === "warning"
                ? "bg-yellow-50 border-yellow-200"
                : "bg-green-50 border-green-200"
            }`}
          >
            <div>
              <p className="font-bold">{row.serial}</p>
              <p className="text-muted-foreground">{row.location}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold">{row.psi} PSI · {row.o2}%</p>
              <p className="text-muted-foreground">{row.time}</p>
            </div>
          </div>
        ))}
        <p className="text-center text-[10px] text-muted-foreground pt-1">Stored in real time • Never lost</p>
      </div>
    ),
    points: [
      "Every reading is timestamped and saved permanently",
      "Accessible from any device — phone, tablet, or computer",
      "Data is encrypted and only visible to your hospital staff",
    ],
  },
  {
    id: 4,
    icon: Monitor,
    color: "from-sky-500 to-blue-600",
    badge: "Step 4 of 7",
    title: "Live Dashboard View",
    subtitle: "What you see right here",
    description:
      "The O2 Monitor dashboard pulls all that stored data and displays it in a clean, easy-to-read format. You can see every cylinder's status, pressure level, location, and estimated time remaining — all in one screen.",
    visual: (
      <div className="w-full max-w-xs mx-auto space-y-2">
        {/* Mini stats row */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Total", val: "12", color: "text-blue-600 bg-blue-50 border-blue-200" },
            { label: "Active", val: "9", color: "text-green-600 bg-green-50 border-green-200" },
            { label: "Low", val: "3", color: "text-red-600 bg-red-50 border-red-200" },
          ].map((s) => (
            <div key={s.label} className={`rounded-lg border p-2 text-center ${s.color}`}>
              <p className="text-lg font-black">{s.val}</p>
              <p className="text-[10px] font-semibold">{s.label}</p>
            </div>
          ))}
        </div>
        {/* Mini cylinder row */}
        <div className="border rounded-lg overflow-hidden">
          <div className="bg-muted px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Cylinder Status
          </div>
          {[
            { id: "ICU-01", loc: "ICU", psi: 1450, color: "text-green-600" },
            { id: "WARD-03", loc: "Ward B", psi: 620, color: "text-yellow-600" },
          ].map((c) => (
            <div key={c.id} className="flex justify-between items-center px-3 py-2 border-t text-xs">
              <span className="font-semibold">{c.id}</span>
              <span className="text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" />{c.loc}</span>
              <span className={`font-bold ${c.color}`}>{c.psi} PSI</span>
            </div>
          ))}
        </div>
      </div>
    ),
    points: [
      "All cylinders shown in one place — no walking around to check",
      "Color-coded: green = good, yellow = low, red = critical",
      "Filter by ward or department to focus on what matters",
    ],
  },
  {
    id: 5,
    icon: Bell,
    color: "from-red-500 to-rose-600",
    badge: "Step 5 of 7",
    title: "Automatic Alerts",
    subtitle: "The system warns you before it's too late",
    description:
      "You don't need to keep watching the dashboard. When a cylinder drops below a safe level, the system automatically sends an alert — visible on screen and as a notification. No cylinder will run out silently.",
    visual: (
      <div className="w-full max-w-xs mx-auto space-y-3">
        {/* Warning alert card */}
        <div className="border-2 border-yellow-400 bg-yellow-50 rounded-xl p-4 flex gap-3 items-start animate-pulse">
          <div className="w-8 h-8 rounded-full bg-yellow-200 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4 text-yellow-700" />
          </div>
          <div>
            <p className="font-bold text-yellow-800 text-sm">⚠️ Attention Needed</p>
            <p className="text-xs text-yellow-700 mt-0.5">
              The cylinder at Ward B is running low (31% remaining). Please arrange a replacement soon.
            </p>
          </div>
        </div>
        {/* Critical alert card */}
        <div className="border-2 border-red-400 bg-red-50 rounded-xl p-4 flex gap-3 items-start">
          <div className="w-8 h-8 rounded-full bg-red-200 flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4 text-red-700 animate-bounce" />
          </div>
          <div>
            <p className="font-bold text-red-800 text-sm">🚨 Action Required</p>
            <p className="text-xs text-red-700 mt-0.5">
              The oxygen cylinder at Emergency is critically low (only 10% remaining). Replace immediately.
            </p>
          </div>
        </div>
      </div>
    ),
    points: [
      "Warning alert when cylinder drops below 50% — gives you time to plan",
      "Critical alert below 20% — needs immediate action",
      "All alerts are logged so nothing gets missed",
    ],
  },
  {
    id: 6,
    icon: RefreshCw,
    color: "from-emerald-500 to-teal-600",
    badge: "Step 6 of 7",
    title: "Replacing a Cylinder",
    subtitle: "Closing the loop",
    description:
      "When a cylinder is replaced, the staff member logs it in the system. This marks the old cylinder as done, resets the readings for the new one, and adds a permanent record showing who replaced it and when.",
    visual: (
      <div className="w-full max-w-xs mx-auto space-y-3">
        <div className="border rounded-xl p-4 bg-card space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Replace Cylinder Form</p>
          <div className="space-y-2">
            {[
              { label: "Staff Name", value: "Dr. Aisha Raza" },
              { label: "New Serial No.", value: "CYL-ER-02B" },
              { label: "Location", value: "Emergency Room" },
              { label: "New Capacity", value: "2000 PSI" },
            ].map((f) => (
              <div key={f.label} className="flex justify-between items-center text-xs border-b pb-1 last:border-0">
                <span className="text-muted-foreground">{f.label}</span>
                <span className="font-semibold">{f.value}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-2 pt-1">
            <div className="flex-1 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold text-center">
              Confirm Replacement
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          Logged to audit history automatically
        </div>
      </div>
    ),
    points: [
      "Click 'Replace Cylinder' directly from the critical alert",
      "Enter the new cylinder details — takes under 30 seconds",
      "Complete history is kept for every replacement ever done",
    ],
  },
  {
    id: 7,
    icon: BarChart2,
    color: "from-indigo-500 to-blue-700",
    badge: "Step 7 of 7",
    title: "Reports & History",
    subtitle: "Full visibility over time",
    description:
      "Everything that has ever happened — every reading, every alert, every cylinder replacement — is stored and viewable as charts and logs. This helps hospital management understand usage patterns and plan better.",
    visual: (
      <div className="w-full max-w-xs mx-auto space-y-3">
        {/* Mini chart */}
        <div className="border rounded-xl p-3 bg-card">
          <p className="text-xs font-bold mb-3">Weekly Oxygen Usage</p>
          <div className="flex items-end gap-2 h-16">
            {[65, 80, 55, 90, 70, 85, 60].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full rounded-t-sm bg-gradient-to-t from-primary to-primary/60"
                  style={{ height: `${h}%` }}
                />
                <span className="text-[9px] text-muted-foreground">
                  {["M", "T", "W", "T", "F", "S", "S"][i]}
                </span>
              </div>
            ))}
          </div>
        </div>
        {/* Audit log mini */}
        <div className="border rounded-xl p-3 bg-card space-y-2">
          <p className="text-xs font-bold">Replacement Audit Log</p>
          {[
            { from: "CYL-ER-02", to: "CYL-ER-02B", by: "Dr. Raza", date: "Today 12:31" },
            { from: "CYL-ICU-04", to: "CYL-ICU-04B", by: "Nurse Priya", date: "Yesterday" },
          ].map((r) => (
            <div key={r.from} className="text-xs flex justify-between border-b pb-1.5 last:border-0">
              <span className="text-muted-foreground">{r.from} → <span className="text-primary font-semibold">{r.to}</span></span>
              <span className="text-muted-foreground">{r.date}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    points: [
      "Charts show which departments use the most oxygen",
      "Audit log shows every replacement with staff name and time",
      "Helps hospital management reorder cylinders on time",
    ],
  },
];

export const DemoTour = ({ open, onClose }: DemoTourProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const step = steps[currentStep];
  const Icon = step.icon;
  const isFirst = currentStep === 0;
  const isLast = currentStep === steps.length - 1;

  const handleNext = () => {
    if (!isLast) setCurrentStep((s) => s + 1);
    else onClose();
  };

  const handlePrev = () => {
    if (!isFirst) setCurrentStep((s) => s - 1);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg p-0 overflow-hidden gap-0">
        {/* Header gradient */}
        <div className={`bg-gradient-to-r ${step.color} p-6 text-white relative`}>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
              <Icon className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest bg-white/20 px-2 py-1 rounded-full">
              {step.badge}
            </span>
          </div>

          <DialogHeader>
            <DialogTitle className="text-xl font-black text-white leading-tight">
              {step.title}
            </DialogTitle>
            <p className="text-white/80 text-sm font-medium mt-1">{step.subtitle}</p>
          </DialogHeader>

          {/* Progress dots */}
          <div className="flex gap-1.5 mt-4">
            {steps.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentStep(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === currentStep
                    ? "w-6 bg-white"
                    : i < currentStep
                    ? "w-3 bg-white/60"
                    : "w-3 bg-white/30"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
          <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>

          {/* Visual */}
          <div className="flex items-center justify-center py-3 bg-secondary/30 rounded-xl border border-border min-h-[140px]">
            {step.visual}
          </div>

          {/* Key points */}
          <div className="space-y-2">
            {step.points.map((point, i) => (
              <div key={i} className="flex items-start gap-2.5 text-sm">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span className="text-foreground/80">{point}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex items-center justify-between gap-3 border-t border-border pt-4">
          <Button
            variant="ghost"
            onClick={handlePrev}
            disabled={isFirst}
            className="gap-2"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </Button>

          <span className="text-xs text-muted-foreground">
            {currentStep + 1} / {steps.length}
          </span>

          <Button onClick={handleNext} className="gap-2">
            {isLast ? (
              <>
                <CheckCircle2 className="w-4 h-4" /> Got it, let's start!
              </>
            ) : (
              <>
                Next <ChevronRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
