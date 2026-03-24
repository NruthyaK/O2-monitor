import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { DashboardNavbar } from "@/components/layout/DashboardNavbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  User, Building2, Calendar, Download, Lock, CheckCircle2,
  AlertCircle, Activity, Bell, RefreshCw, FileText, Shield,
  Hash, MapPin, Phone, Mail,
} from "lucide-react";
import { collection, query, where, getDocs, orderBy, limit } from "firebase/firestore";
import { db } from "@/services/firebase";
import { toast } from "sonner";

interface RecentAlert {
  id: string;
  message: string;
  type: string;
  timestamp: string;
}
interface RecentReplacement {
  id: string;
  oldSerialNumber: string;
  newSerialNumber: string;
  newLocation: string;
  staffName: string;
  replacedAt: string;
}

const Settings = () => {
  const { user, profile, hospital, userRole, registeredAt, reauthAndUpdatePassword, updatePassword } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<"profile" | "security" | "history" | "download">("profile");

  // Password change
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState(false);

  // History
  const [alerts, setAlerts] = useState<RecentAlert[]>([]);
  const [replacements, setReplacements] = useState<RecentReplacement[]>([]);
  const [readingCount, setReadingCount] = useState(0);
  const [historyLoading, setHistoryLoading] = useState(false);

  const isGoogleUser = !user?.email?.includes("password");

  useEffect(() => {
    if (!hospital?.id) return;
    const loadHistory = async () => {
      setHistoryLoading(true);
      const facilityId = hospital.id;

      // ── Readings: Firestore + localStorage fallback ──
      try {
        const readSnap = await getDocs(
          query(collection(db, "readings"), where("facilityId", "==", facilityId))
        );
        let count = readSnap.size;
        try {
          const localRaw = localStorage.getItem("o2monitor.runtime.readings");
          if (localRaw) {
            const parsed = JSON.parse(localRaw) as Record<string, unknown[]>;
            count = Math.max(count, (parsed[facilityId] || []).length);
          }
        } catch (_e) { /* ignore */ }
        setReadingCount(count);
      } catch (_err) {
        try {
          const localRaw = localStorage.getItem("o2monitor.runtime.readings");
          if (localRaw) {
            const parsed = JSON.parse(localRaw) as Record<string, unknown[]>;
            setReadingCount((parsed[facilityId] || []).length);
          }
        } catch (_e) { /* ignore */ }
      }

      // ── Alerts: Firestore + localStorage fallback ──
      try {
        const alertsSnap = await getDocs(
          query(collection(db, "alerts"), where("facilityId", "==", facilityId), orderBy("timestamp", "desc"), limit(20))
        );
        let alertList = alertsSnap.docs.map((d) => ({
          id: d.id,
          message: d.data().message || "",
          type: d.data().type || "info",
          timestamp: d.data().timestamp?.toDate?.()?.toLocaleString() || "--",
        }));
        if (alertList.length === 0) {
          try {
            const localRaw = localStorage.getItem("o2monitor.runtime.alerts");
            if (localRaw) {
              const parsed = JSON.parse(localRaw) as Record<string, Array<{id: string; message: string; type: string; timestamp: string}>>;
              alertList = (parsed[facilityId] || []).slice(0, 20).map((a) => ({
                id: a.id || String(Math.random()),
                message: a.message || "",
                type: a.type || "info",
                timestamp: a.timestamp ? new Date(a.timestamp).toLocaleString() : "--",
              }));
            }
          } catch (_e) { /* ignore */ }
        }
        setAlerts(alertList);
      } catch (err) {
        console.error("Alerts load failed:", err);
      }

      // ── Replacements: Firestore + localStorage simulation fallback ──
      try {
        const replSnap = await getDocs(
          query(collection(db, "cylinder_replacements"), where("facilityId", "==", facilityId), orderBy("replacedAt", "desc"), limit(20))
        );
        let replList = replSnap.docs.map((d) => ({
          id: d.id,
          oldSerialNumber: d.data().oldSerialNumber || "",
          newSerialNumber: d.data().newSerialNumber || "",
          newLocation: d.data().newLocation || "",
          staffName: d.data().staffName || "",
          replacedAt: d.data().replacedAt?.toDate?.()?.toLocaleString() || "--",
        }));
        if (replList.length === 0) {
          try {
            const simRaw = localStorage.getItem("o2monitor.simulation.runtime.v2");
            if (simRaw) {
              type HistoryItem = { id: string; oldSerialNumber: string; newSerialNumber: string; newLocation: string; staffName: string; replacedAt: string };
              const parsed = JSON.parse(simRaw) as { facilities: Record<string, { history: HistoryItem[] }> };
              const history = parsed.facilities?.[facilityId]?.history || [];
              replList = history.slice(0, 20).map((h) => ({
                id: h.id || String(Math.random()),
                oldSerialNumber: h.oldSerialNumber || "",
                newSerialNumber: h.newSerialNumber || "",
                newLocation: h.newLocation || "",
                staffName: h.staffName || "",
                replacedAt: h.replacedAt ? new Date(h.replacedAt).toLocaleString() : "--",
              }));
            }
          } catch (_e) { /* ignore */ }
        }
        setReplacements(replList);
      } catch (err) {
        console.error("Replacements load failed:", err);
      }

      setHistoryLoading(false);
    };
    loadHistory();
  }, [hospital?.id]);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError("");
    setPwSuccess(false);

    if (newPassword !== confirmNewPassword) {
      setPwError(t.passwordsDoNotMatch);
      return;
    }
    if (newPassword.length < 8) {
      setPwError("New password must be at least 8 characters.");
      return;
    }

    setPwLoading(true);
    let result;
    if (currentPassword) {
      result = await reauthAndUpdatePassword(currentPassword, newPassword);
    } else {
      result = await updatePassword(newPassword);
    }
    setPwLoading(false);

    if (result.error) {
      setPwError(result.error.message);
    } else {
      setPwSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      toast.success("Password updated successfully.");
    }
  };

  const handleDownloadPDF = () => {
    const regDate = registeredAt
      ? new Date(registeredAt).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })
      : "N/A";

    const alertsHTML = alerts.length
      ? alerts.map((a) => `
          <tr>
            <td style="padding:8px;border-bottom:1px solid #eee;">${a.type.toUpperCase()}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;">${a.message}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;white-space:nowrap;">${a.timestamp}</td>
          </tr>`).join("")
      : `<tr><td colspan="3" style="padding:8px;color:#888;">No alerts recorded</td></tr>`;

    const replacementsHTML = replacements.length
      ? replacements.map((r) => `
          <tr>
            <td style="padding:8px;border-bottom:1px solid #eee;">${r.oldSerialNumber} -> ${r.newSerialNumber}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;">${r.newLocation}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;">${r.staffName}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;white-space:nowrap;">${r.replacedAt}</td>
          </tr>`).join("")
      : `<tr><td colspan="4" style="padding:8px;color:#888;">No replacements recorded</td></tr>`;

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>O2Monitor -- Hospital Data Report</title>
  <style>
    body { font-family: Arial, sans-serif; color: #1a1a1a; margin: 0; padding: 40px; }
    .header { background: linear-gradient(135deg, #1e40af, #0ea5e9); color: white; padding: 32px; border-radius: 12px; margin-bottom: 32px; }
    .header h1 { margin: 0 0 4px 0; font-size: 28px; }
    .header p { margin: 0; opacity: 0.85; font-size: 14px; }
    .section { margin-bottom: 32px; }
    .section h2 { font-size: 16px; font-weight: bold; color: #1e40af; border-bottom: 2px solid #e0e7ef; padding-bottom: 8px; margin-bottom: 16px; text-transform: uppercase; letter-spacing: 0.05em; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .info-item { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
    .info-item label { font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; display: block; margin-bottom: 4px; }
    .info-item span { font-size: 14px; font-weight: 600; color: #0f172a; }
    .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .stat-card { background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 8px; padding: 16px; text-align: center; }
    .stat-card .num { font-size: 32px; font-weight: 900; color: #0284c7; }
    .stat-card .lbl { font-size: 11px; color: #64748b; font-weight: bold; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { background: #f1f5f9; padding: 10px 8px; text-align: left; font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: bold; }
    .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; text-align: center; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <div class="header">
    <h1>O2Monitor -- Hospital Data Report</h1>
    <p>Generated on ${new Date().toLocaleString("en-IN")} &nbsp;|&nbsp; ${hospital?.name || "Hospital"}</p>
  </div>

  <div class="section">
    <h2>Account Information</h2>
    <div class="info-grid">
      <div class="info-item"><label>Administrator Name</label><span>${profile?.full_name || "--"}</span></div>
      <div class="info-item"><label>Email Address</label><span>${user?.email || "--"}</span></div>
      <div class="info-item"><label>Role</label><span>${userRole?.role === "hospital_admin" ? "Hospital Administrator" : "Medical Staff"}</span></div>
      <div class="info-item"><label>Date of Registration</label><span>${regDate}</span></div>
    </div>
  </div>

  <div class="section">
    <h2>Hospital Information</h2>
    <div class="info-grid">
      <div class="info-item"><label>Hospital Name</label><span>${hospital?.name || "--"}</span></div>
      <div class="info-item"><label>Registration ID</label><span>${hospital?.registration_id || "--"}</span></div>
      <div class="info-item" style="grid-column:span 2"><label>Address</label><span>${hospital?.address || "--"}</span></div>
    </div>
  </div>

  <div class="section">
    <h2>Activity Summary</h2>
    <div class="stats-grid">
      <div class="stat-card"><div class="num">${readingCount}</div><div class="lbl">Readings Logged</div></div>
      <div class="stat-card"><div class="num">${alerts.length}</div><div class="lbl">Alerts Received</div></div>
      <div class="stat-card"><div class="num">${replacements.length}</div><div class="lbl">Cylinder Replacements</div></div>
    </div>
  </div>

  <div class="section">
    <h2>Alert History (Last 20)</h2>
    <table>
      <thead><tr><th>Type</th><th>Message</th><th>Date &amp; Time</th></tr></thead>
      <tbody>${alertsHTML}</tbody>
    </table>
  </div>

  <div class="section">
    <h2>Cylinder Replacement Log (Last 20)</h2>
    <table>
      <thead><tr><th>Cylinders</th><th>Location</th><th>Staff</th><th>Date &amp; Time</th></tr></thead>
      <tbody>${replacementsHTML}</tbody>
    </table>
  </div>

  <div class="footer">
    This report was generated by O2Monitor &mdash; Oxygen Cylinder Monitoring System &mdash; Confidential
  </div>
</body>
</html>`;

    const win = window.open("", "_blank");
    if (!win) { toast.error("Popup blocked. Please allow popups and try again."); return; }
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); }, 500);
  };

  const tabs = [
    { id: "profile", label: t.personalInfo, icon: User },
    { id: "security", label: t.changePassword, icon: Lock },
    { id: "history", label: t.activityHistory, icon: Activity },
    { id: "download", label: t.downloadData, icon: Download },
  ] as const;

  const regDateFormatted = registeredAt
    ? new Date(registeredAt).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric", weekday: "long" })
    : "--";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <DashboardNavbar />
      <main className="flex-1 pt-16 lg:pt-20">
        <section className="py-8 bg-secondary/30 border-b border-border/50">
          <div className="container-section">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                  {t.settingsTitle}
                </h1>
                <p className="text-muted-foreground mt-1">{t.accountSettings}</p>
              </div>
              <Button variant="outline" onClick={() => navigate("/dashboard")}>← {t.back} to Dashboard</Button>
            </div>
          </div>
        </section>

        <section className="py-8">
          <div className="container-section">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">

              {/* Sidebar */}
              <div className="lg:col-span-1">
                <div className="glass-card p-4 space-y-1">
                  {/* Avatar */}
                  <div className="flex flex-col items-center py-4 border-b border-border mb-3">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg mb-3">
                      <User className="w-8 h-8 text-white" />
                    </div>
                    <p className="font-bold text-sm">{profile?.full_name || "User"}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                    <span className="mt-2 text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">
                      {userRole?.role === "hospital_admin" ? t.hospitalAdmin : t.medicalStaff}
                    </span>
                  </div>

                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                        activeTab === tab.id
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      <tab.icon className="w-4 h-4 shrink-0" />
                      {tab.label}
                    </button>
                  ))}

                  {/* Language Switcher */}
                  <div className="pt-3 mt-3 border-t border-border">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-2">{t.language}</p>
                    <div className="flex gap-1 px-2">
                      {(["en", "hi", "te"] as const).map((lang) => (
                        <button
                          key={lang}
                          onClick={() => setLanguage(lang)}
                          className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                            language === lang ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {lang === "en" ? "EN" : lang === "hi" ? "हिं" : "తె"}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Main Content */}
              <div className="lg:col-span-3">

                {/* PROFILE TAB */}
                {activeTab === "profile" && (
                  <div className="glass-card p-6 space-y-6">
                    <h2 className="text-lg font-bold flex items-center gap-2"><User className="w-5 h-5 text-primary" />{t.personalInfo}</h2>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground uppercase tracking-wider">{t.name}</Label>
                        <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border border-border">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{profile?.full_name || "--"}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground uppercase tracking-wider">{t.email}</Label>
                        <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border border-border">
                          <Mail className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{user?.email || "--"}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground uppercase tracking-wider">{t.role}</Label>
                        <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border border-border">
                          <Shield className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{userRole?.role === "hospital_admin" ? t.hospitalAdmin : t.medicalStaff}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground uppercase tracking-wider">{t.phone}</Label>
                        <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border border-border">
                          <Phone className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{profile?.phone_number || "--"}</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-border pt-5">
                      <h2 className="text-lg font-bold flex items-center gap-2 mb-4"><Building2 className="w-5 h-5 text-primary" />{t.hospitalInfo}</h2>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <Label className="text-xs text-muted-foreground uppercase tracking-wider">{t.hospitalName}</Label>
                          <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border border-border">
                            <Building2 className="w-4 h-4 text-muted-foreground" />
                            <span className="font-medium">{hospital?.name || "--"}</span>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs text-muted-foreground uppercase tracking-wider">{t.hospitalId}</Label>
                          <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border border-border">
                            <Hash className="w-4 h-4 text-muted-foreground" />
                            <span className="font-medium">{hospital?.registration_id || "--"}</span>
                          </div>
                        </div>
                        <div className="space-y-1 sm:col-span-2">
                          <Label className="text-xs text-muted-foreground uppercase tracking-wider">{t.address}</Label>
                          <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border border-border">
                            <MapPin className="w-4 h-4 text-muted-foreground" />
                            <span className="font-medium">{hospital?.address || "--"}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-border pt-5">
                      <h2 className="text-lg font-bold flex items-center gap-2 mb-4"><Calendar className="w-5 h-5 text-primary" />{t.registrationDate}</h2>
                      <div className="p-4 rounded-xl bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20">
                        <p className="text-lg font-bold text-foreground">{regDateFormatted}</p>
                        <p className="text-sm text-muted-foreground mt-1">Your hospital has been registered on O2Monitor since this date.</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* SECURITY TAB */}
                {activeTab === "security" && (
                  <div className="glass-card p-6">
                    <h2 className="text-lg font-bold flex items-center gap-2 mb-6"><Lock className="w-5 h-5 text-primary" />{t.changePassword}</h2>

                    {isGoogleUser && (
                      <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 mb-6 flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                        <p className="text-sm text-blue-700">
                          You signed up with Google. If you set a password during registration, you can update it here. Otherwise, sign in via Google to access your account.
                        </p>
                      </div>
                    )}

                    <form onSubmit={handlePasswordChange} className="space-y-4 max-w-sm">
                      {pwError && (
                        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-destructive" />
                          <p className="text-sm text-destructive">{pwError}</p>
                        </div>
                      )}
                      {pwSuccess && (
                        <div className="p-3 rounded-lg bg-green-50 border border-green-200 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                          <p className="text-sm text-green-700">Password updated successfully.</p>
                        </div>
                      )}

                      <div className="space-y-2">
                        <Label>{t.currentPassword}</Label>
                        <Input type="password" placeholder="Enter current password" value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>{t.newPassword}</Label>
                        <Input type="password" placeholder="Min. 8 characters" value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)} required />
                      </div>
                      <div className="space-y-2">
                        <Label>{t.confirmPassword}</Label>
                        <Input type="password" placeholder="Confirm new password" value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)} required />
                        {confirmNewPassword && newPassword !== confirmNewPassword && (
                          <p className="text-xs text-destructive">{t.passwordsDoNotMatch}</p>
                        )}
                      </div>

                      <Button type="submit" disabled={pwLoading}>
                        {pwLoading ? "Updating..." : t.changePassword}
                      </Button>
                    </form>
                  </div>
                )}

                {/* HISTORY TAB */}
                {activeTab === "history" && (
                  <div className="space-y-6">
                    {/* Stats */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {[
                        { icon: Activity, label: t.readingsLogged, value: readingCount, color: "text-primary bg-primary/10" },
                        { icon: Bell, label: t.alertsReceived, value: alerts.length, color: "text-destructive bg-destructive/10" },
                        { icon: RefreshCw, label: t.cylinderReplacements, value: replacements.length, color: "text-accent bg-accent/10" },
                      ].map((s) => (
                        <div key={s.label} className="glass-card p-5 text-center">
                          <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mx-auto mb-3`}>
                            <s.icon className="w-5 h-5" />
                          </div>
                          <p className="text-3xl font-black">{historyLoading ? "--" : s.value}</p>
                          <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
                        </div>
                      ))}
                    </div>

                    {/* Alert History */}
                    <div className="glass-card p-6">
                      <h3 className="font-bold mb-4 flex items-center gap-2"><Bell className="w-4 h-4 text-destructive" />Recent Alerts</h3>
                      {historyLoading ? (
                        <p className="text-muted-foreground text-sm">Loading...</p>
                      ) : alerts.length === 0 ? (
                        <p className="text-muted-foreground text-sm">{t.noHistoryYet}</p>
                      ) : (
                        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                          {alerts.map((a) => (
                            <div key={a.id} className={`p-3 rounded-lg border text-sm flex gap-3 ${
                              a.type === "critical" ? "bg-destructive/5 border-destructive/20" :
                              a.type === "warning" ? "bg-yellow-50 border-yellow-200" : "bg-muted border-border"}`}>
                              <Bell className={`w-4 h-4 shrink-0 mt-0.5 ${a.type === "critical" ? "text-destructive" : a.type === "warning" ? "text-yellow-600" : "text-muted-foreground"}`} />
                              <div className="flex-1">
                                <p>{a.message}</p>
                                <p className="text-xs text-muted-foreground mt-1">{a.timestamp}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Replacement History */}
                    <div className="glass-card p-6">
                      <h3 className="font-bold mb-4 flex items-center gap-2"><RefreshCw className="w-4 h-4 text-accent" />{t.cylinderReplacements}</h3>
                      {historyLoading ? (
                        <p className="text-muted-foreground text-sm">Loading...</p>
                      ) : replacements.length === 0 ? (
                        <p className="text-muted-foreground text-sm">{t.noHistoryYet}</p>
                      ) : (
                        <div className="overflow-x-auto -mx-2 px-2">
                          <table className="w-full text-sm min-w-[500px]">
                            <thead>
                              <tr className="border-b border-border">
                                <th className="text-left py-2 px-3 text-xs text-muted-foreground font-semibold">Cylinders</th>
                                <th className="text-left py-2 px-3 text-xs text-muted-foreground font-semibold">Location</th>
                                <th className="text-left py-2 px-3 text-xs text-muted-foreground font-semibold">Staff</th>
                                <th className="text-left py-2 px-3 text-xs text-muted-foreground font-semibold">Date</th>
                              </tr>
                            </thead>
                            <tbody>
                              {replacements.map((r) => (
                                <tr key={r.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                                  <td className="py-2 px-3 font-mono text-xs">{r.oldSerialNumber} {"->"} <span className="text-primary">{r.newSerialNumber}</span></td>
                                  <td className="py-2 px-3">{r.newLocation}</td>
                                  <td className="py-2 px-3">{r.staffName}</td>
                                  <td className="py-2 px-3 text-xs text-muted-foreground">{r.replacedAt}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* DOWNLOAD TAB */}
                {activeTab === "download" && (
                  <div className="glass-card p-6 space-y-6">
                    <h2 className="text-lg font-bold flex items-center gap-2"><FileText className="w-5 h-5 text-primary" />{t.downloadData}</h2>
                    <p className="text-muted-foreground">{t.downloadDataDesc}</p>

                    <div className="p-6 border-2 border-dashed border-border rounded-xl flex flex-col items-center gap-4 text-center">
                      <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                        <FileText className="w-8 h-8 text-primary" />
                      </div>
                      <div>
                        <p className="font-bold text-lg">{hospital?.name || "Hospital"} -- Full Report</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          Includes: profile, hospital info, {readingCount} readings, {alerts.length} alerts, {replacements.length} cylinder replacements
                        </p>
                      </div>
                      <Button onClick={handleDownloadPDF} className="gap-2 h-12 px-8">
                        <Download className="w-5 h-5" />
                        {t.downloadAsPDF}
                      </Button>
                      <p className="text-xs text-muted-foreground">Opens a print-ready PDF in a new tab. Use Ctrl+P / Cmd+P to save.</p>
                    </div>

                    {/* What's included */}
                    <div>
                      <p className="text-sm font-semibold mb-3">What's included in the PDF:</p>
                      <div className="space-y-2">
                        {[
                          "Personal & hospital account information",
                          "Date of registration on O2Monitor",
                          "Full alert history with timestamps",
                          "Complete cylinder replacement audit log",
                          "Total readings count",
                        ].map((item) => (
                          <div key={item} className="flex items-center gap-2 text-sm">
                            <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Settings;
