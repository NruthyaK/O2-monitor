import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity, LogOut, User, Building2, Moon, Sun, Settings, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";

export const DashboardNavbar = () => {
  const { profile, hospital, userRole, signOut } = useAuth();
  const { isDark, setTheme } = useTheme();
  const { t, language, setLanguage } = useLanguage();
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const navigate = useNavigate();

  const getRoleLabel = (role?: string) => {
    if (role === "hospital_admin") return t.hospitalAdmin;
    if (role === "medical_staff") return t.medicalStaff;
    return "User";
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await signOut();
    setIsLoggingOut(false);
    setIsLogoutOpen(false);
  };

  const langLabels = { en: "EN", hi: "हिं", te: "తె" } as const;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
      <nav className="container-section">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg group-hover:shadow-glow transition-shadow duration-300">
              <Activity className="w-5 h-5 text-primary-foreground" />
            </div>
            <div className="hidden sm:block">
              <span className="font-bold text-lg text-foreground">O2</span>
              <span className="font-semibold text-lg text-primary">Monitor</span>
            </div>
          </Link>

          {/* Right controls */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Hospital Info */}
            <div className="hidden md:flex items-center gap-3 px-4 py-2 rounded-lg bg-muted/50">
              <Building2 className="w-5 h-5 text-primary" />
              <div className="text-sm">
                <p className="font-medium text-foreground">{hospital?.name || "Hospital"}</p>
                <p className="text-xs text-muted-foreground">{hospital?.registration_id}</p>
              </div>
            </div>

            {/* User Info */}
            <div className="hidden md:flex items-center gap-3 px-4 py-2 rounded-lg bg-muted/50">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-4 h-4 text-primary" />
              </div>
              <div className="text-sm">
                <p className="font-medium text-foreground">{profile?.full_name || "User"}</p>
                <p className="text-xs text-muted-foreground">{getRoleLabel(userRole?.role)}</p>
              </div>
            </div>

            {/* Language Switcher */}
            <div className="relative">
              <button
                onClick={() => setShowLangMenu(!showLangMenu)}
                className="p-2 rounded-lg hover:bg-muted transition-colors flex items-center gap-1.5 text-sm font-semibold text-muted-foreground"
                aria-label="Switch language"
              >
                <Globe className="w-4 h-4" />
                <span className="hidden sm:inline">{langLabels[language]}</span>
              </button>
              {showLangMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowLangMenu(false)} />
                  <div className="absolute right-0 top-full mt-1 bg-card border border-border rounded-lg shadow-xl z-20 min-w-[120px] overflow-hidden">
                    {(["en", "hi", "te"] as const).map((lang) => (
                      <button
                        key={lang}
                        onClick={() => { setLanguage(lang); setShowLangMenu(false); }}
                        className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-muted transition-colors ${language === lang ? "bg-primary/10 text-primary font-semibold" : "text-foreground"}`}
                      >
                        <span>{langLabels[lang]}</span>
                        <span className="text-muted-foreground">{lang === "en" ? "English" : lang === "hi" ? "हिंदी" : "తెలుగు"}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="p-2 rounded-lg hover:bg-muted transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-5 h-5 text-foreground" /> : <Moon className="w-5 h-5 text-foreground" />}
            </button>

            {/* Settings */}
            <button
              onClick={() => navigate("/settings")}
              className="p-2 rounded-lg hover:bg-muted transition-colors"
              aria-label={t.settings}
            >
              <Settings className="w-5 h-5 text-foreground" />
            </button>

            {/* Logout */}
            <AlertDialog open={isLogoutOpen} onOpenChange={setIsLogoutOpen}>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">{t.logout}</span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t.confirmLogout}</AlertDialogTitle>
                  <AlertDialogDescription>{t.confirmLogoutDesc}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t.stayLoggedIn}</AlertDialogCancel>
                  <AlertDialogAction onClick={handleLogout} disabled={isLoggingOut}>
                    {isLoggingOut ? t.loggingOut : t.yesLogout}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </nav>
    </header>
  );
};
