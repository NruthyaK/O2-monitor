import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Activity,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Globe,
} from "lucide-react";
import { z } from "zod";

const GoogleIcon = () => (
  <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.2-1.4 3.6-5.5 3.6-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C17 3 14.7 2 12 2a10 10 0 0 0 0 20c5.8 0 9.7-4 9.7-9.7 0-.7-.1-1.3-.2-1.9H12z" />
    <path fill="#34A853" d="M3.8 7.7l3.2 2.3C7.9 8.1 9.8 6.7 12 6.7c1.9 0 3.2.8 3.9 1.5l2.7-2.6C17 3 14.7 2 12 2 8.1 2 4.8 4.2 3.1 7.4z" />
    <path fill="#4A90E2" d="M12 22c2.6 0 4.8-.8 6.4-2.3l-3-2.4c-.8.5-2 .9-3.4.9-4 0-5.2-2.6-5.5-3.8l-3.2 2.5C4.8 19.9 8.1 22 12 22z" />
    <path fill="#FBBC05" d="M3.1 7.4A10 10 0 0 0 2 12c0 1.7.4 3.3 1.1 4.8l3.2-2.5a6 6 0 0 1 0-4.3z" />
  </svg>
);

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { signIn, signInWithGoogle, user, hospital, loading: authLoading } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const successMessage = location.state?.message;
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || "/dashboard";

  // Redirect if already logged in AND hospital loaded
  if (!authLoading && user && hospital) {
    navigate(from, { replace: true });
    return null;
  }

  const loginSchema = z.object({
    email: z.string().email(t.emailAddress),
    password: z.string().min(6, t.password),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      setError(result.error.errors[0].message);
      return;
    }

    setLoading(true);
    const { error: signInError, requiresEmailVerification, email: vEmail } = await signIn(email, password);

    if (signInError) {
      setError(signInError.message.includes("Invalid login credentials")
        ? "Invalid email or password. Please check your credentials and try again."
        : signInError.message);
      setLoading(false);
    } else if (requiresEmailVerification) {
      setLoading(false);
      navigate("/verify-email", { state: { email: vEmail || email.trim().toLowerCase() } });
    } else {
      // onAuthStateChanged will set hospital → the redirect guard above will fire
      // Keep loading=true so user sees spinner while profile loads
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setLoading(true);
    const { error: googleError } = await signInWithGoogle();

    if (googleError) {
      setError(googleError.message);
      setLoading(false);
      return;
    }
    // onAuthStateChanged will load hospital → redirect guard at top fires automatically
    // Keep loading=true during that brief window
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/30 flex items-center justify-center px-4">
      <div className="w-full max-w-md">

        {/* Language Switcher */}
        <div className="flex justify-end mb-4">
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            <Globe className="w-3.5 h-3.5 text-muted-foreground ml-1.5" />
            {(["en", "hi", "te"] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                  language === lang
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {lang === "en" ? "EN" : lang === "hi" ? "हिं" : "తె"}
              </button>
            ))}
          </div>
        </div>

        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
              <Activity className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <span className="font-bold text-2xl text-foreground">O2</span>
              <span className="font-semibold text-2xl text-primary">Monitor</span>
            </div>
          </Link>
          <h1 className="text-2xl font-bold mt-6 mb-2">{t.welcomeBack}</h1>
          <p className="text-muted-foreground">{t.signInToAccount}</p>
        </div>

        <div className="glass-card p-8">
          {/* Google Sign-in */}
          <div className="space-y-4 mb-6">
            <Button type="button" variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={loading}>
              <GoogleIcon />
              {t.continueWithGoogle}
            </Button>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground tracking-wider">{t.orSignInWithEmail}</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {successMessage && (
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                <p className="text-sm text-green-600 font-medium">{successMessage}</p>
              </div>
            )}
            {error && (
              <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">{t.emailAddress}</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input id="email" type="email" placeholder="admin@hospital.com" value={email}
                  onChange={(e) => setEmail(e.target.value)} className="pl-10" required autoComplete="email" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t.password}</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input id="password" type={showPassword ? "text" : "password"} placeholder="••••••••"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10" required autoComplete="current-password" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end">
              <Link to="/forgot-password" className="text-sm text-primary hover:underline">{t.forgotPassword}</Link>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? t.signingIn : t.signIn}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              {t.newHospital}{" "}
              <Link to="/register" className="text-primary font-medium hover:underline">{t.registerHere}</Link>
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="w-4 h-4" />
          <span>{t.secureConnection}</span>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-4">
          <Link to="/" className="hover:text-primary">{t.backToHome}</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
