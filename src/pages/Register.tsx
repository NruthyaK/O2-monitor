import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Activity, AlertCircle, Eye, EyeOff, Building2, User,
  Phone, Mail, Lock, Hash, MapPin, CheckCircle2, Globe,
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

const Register = () => {
  const { t, language, setLanguage } = useLanguage();

  const registerSchema = z
    .object({
      hospitalName: z.string().min(2).max(100),
      registrationId: z.string().min(3).max(50),
      hospitalAddress: z.string().min(3).max(200),
      fullName: z.string().min(2).max(100),
      role: z.enum(["hospital_admin", "medical_staff"]),
      email: z.string().email().max(255),
      phone: z.string().optional(),
      password: z.string().min(8, "Password must be at least 8 characters"),
      confirmPassword: z.string(),
    })
    .refine((d) => d.password === d.confirmPassword, {
      message: t.passwordsDoNotMatch,
      path: ["confirmPassword"],
    });

  const [formData, setFormData] = useState({
    hospitalName: "",
    registrationId: "",
    hospitalAddress: "",
    fullName: "",
    role: "hospital_admin" as "hospital_admin" | "medical_staff",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [googlePending, setGooglePending] = useState<{ email: string; fullName: string } | null>(null);
  const [googleDetails, setGoogleDetails] = useState({
    fullName: "",
    hospitalName: "",
    hospitalId: "",
    hospitalAddress: "",
    role: "hospital_admin" as "hospital_admin" | "medical_staff",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [showGooglePass, setShowGooglePass] = useState(false);
  const [showGoogleConfirm, setShowGoogleConfirm] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { signUp, signOut, startGoogleRegistration, completeGoogleRegistration, user, hospital, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  if (!authLoading && user && hospital) {
    navigate("/dashboard");
    return null;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const result = registerSchema.safeParse(formData);
    if (!result.success) { setError(result.error.errors[0].message); return; }

    setLoading(true);
    const { error: signUpError, requiresEmailVerification, email } = await signUp(
      formData.email, formData.password,
      { name: formData.hospitalName, registration_id: formData.registrationId, address: formData.hospitalAddress },
      { full_name: formData.fullName, phone_number: formData.phone, role: formData.role }
    );
    setLoading(false);

    if (signUpError) { setError(signUpError.message); return; }

    if (requiresEmailVerification) {
      navigate("/verify-email", { state: { email: email || formData.email.trim().toLowerCase() } });
    } else {
      navigate("/login", { state: { message: "Hospital registered successfully! Please sign in." } });
    }
  };

  const handleGoogleSignup = async () => {
    setError("");
    setLoading(true);
    const result = await startGoogleRegistration();
    setLoading(false);
    if (result.error) { setError(result.error.message); return; }
    setGooglePending({ email: result.email || "", fullName: result.fullName || "" });
    setGoogleDetails((p) => ({ ...p, fullName: result.fullName || "" }));
  };

  const handleGoogleDetailsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!googlePending) return;
    if (googleDetails.password && googleDetails.password !== googleDetails.confirmPassword) {
      setError(t.passwordsDoNotMatch); return;
    }
    if (googleDetails.password && googleDetails.password.length < 8) {
      setError("Password must be at least 8 characters."); return;
    }
    if (!googleDetails.hospitalName || !googleDetails.hospitalId || !googleDetails.hospitalAddress || !googleDetails.fullName) {
      setError("Please fill in all required fields."); return;
    }

    setLoading(true);
    const completion = await completeGoogleRegistration({
      email: googlePending.email,
      fullName: googleDetails.fullName,
      hospitalName: googleDetails.hospitalName,
      hospitalId: googleDetails.hospitalId,
      hospitalAddress: googleDetails.hospitalAddress,
      phoneNumber: googleDetails.phone,
      role: googleDetails.role,
      password: googleDetails.password || undefined,
    });
    setLoading(false);

    if (completion.error) { setError(completion.error.message); return; }

    await signOut();
    navigate("/login", { state: { message: "Registration complete! Please sign in to access your dashboard." } });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/30 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg">

        {/* Language Switcher */}
        <div className="flex justify-end mb-4">
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            <Globe className="w-3.5 h-3.5 text-muted-foreground ml-1.5" />
            {(["en", "hi", "te"] as const).map((lang) => (
              <button key={lang} onClick={() => setLanguage(lang)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${language === lang ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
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
          <h1 className="text-2xl font-bold mt-6 mb-2">{t.hospitalRegistration}</h1>
          <p className="text-muted-foreground">
            {googlePending ? "Complete your hospital details to finish registration" : t.createHospitalAccount}
          </p>
        </div>

        <div className="glass-card p-8">
          {!googlePending ? (
            <>
              {/* Google Button */}
              <div className="space-y-4 mb-6">
                <Button type="button" variant="outline" className="w-full" onClick={handleGoogleSignup} disabled={loading}>
                  <GoogleIcon />{t.registerWithGoogle}
                </Button>
                <div className="relative">
                  <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground tracking-wider">{t.orRegisterWithEmail}</span>
                  </div>
                </div>
              </div>

              {/* Email Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}

                {/* Hospital Info */}
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">{t.hospitalInformation}</p>
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>{t.hospitalName}</Label>
                        <div className="relative"><Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input name="hospitalName" placeholder="City General Hospital" value={formData.hospitalName} onChange={handleChange} className="pl-9" required /></div>
                      </div>
                      <div className="space-y-2">
                        <Label>{t.registrationId}</Label>
                        <div className="relative"><Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input name="registrationId" placeholder="HOSP-001" value={formData.registrationId} onChange={handleChange} className="pl-9" required /></div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>{t.hospitalAddress}</Label>
                      <div className="relative"><MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input name="hospitalAddress" placeholder="123 Medical Drive, City" value={formData.hospitalAddress} onChange={handleChange} className="pl-9" required /></div>
                    </div>
                  </div>
                </div>

                {/* Admin Info */}
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">{t.administratorDetails}</p>
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>{t.fullName}</Label>
                        <div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input name="fullName" placeholder="Dr. Jane Smith" value={formData.fullName} onChange={handleChange} className="pl-9" required /></div>
                      </div>
                      <div className="space-y-2">
                        <Label>{t.phoneOptional}</Label>
                        <div className="relative"><Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input name="phone" type="tel" placeholder="+91 9876543210" value={formData.phone} onChange={handleChange} className="pl-9" /></div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>{t.yourRole}</Label>
                      <select name="role" value={formData.role} onChange={handleChange}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" required>
                        <option value="hospital_admin">{t.hospitalAdmin}</option>
                        <option value="medical_staff">{t.medicalStaff}</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label>{t.emailAddress}</Label>
                      <div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input name="email" type="email" placeholder="admin@hospital.com" value={formData.email} onChange={handleChange} className="pl-9" required /></div>
                    </div>
                  </div>
                </div>

                {/* Password */}
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">{t.setPassword}</p>
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label>{t.password}</Label>
                      <div className="relative"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input name="password" type={showPassword ? "text" : "password"} placeholder={t.minChars}
                          value={formData.password} onChange={handleChange} className="pl-9 pr-10" required />
                        <button type="button" onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>{t.confirmPassword}</Label>
                      <div className="relative"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input name="confirmPassword" type={showConfirmPassword ? "text" : "password"}
                          placeholder="Re-enter your password" value={formData.confirmPassword} onChange={handleChange} className="pl-9 pr-10" required />
                        <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                        <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="w-3 h-3" />{t.passwordsDoNotMatch}</p>
                      )}
                      {formData.confirmPassword && formData.password === formData.confirmPassword && formData.password.length >= 8 && (
                        <p className="text-xs text-green-600 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />{t.passwordsMatch}</p>
                      )}
                    </div>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? t.creatingAccount : t.completeRegistration}
                </Button>
              </form>
            </>
          ) : (
            /* Google Registration - Complete Details */
            <>
              <div className="p-4 rounded-lg bg-primary/10 border border-primary/20 flex items-start gap-3 mb-6">
                <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">{t.googleAccountConnected}</p>
                  <p className="text-sm text-muted-foreground">{googlePending.email}</p>
                </div>
              </div>

              <form onSubmit={handleGoogleDetailsSubmit} className="space-y-5">
                {error && (
                  <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}

                {/* Hospital Info */}
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">{t.hospitalInformation}</p>
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>{t.hospitalName}</Label>
                        <div className="relative"><Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input placeholder="City General Hospital" value={googleDetails.hospitalName}
                            onChange={(e) => setGoogleDetails((p) => ({ ...p, hospitalName: e.target.value }))} className="pl-9" required /></div>
                      </div>
                      <div className="space-y-2">
                        <Label>{t.hospitalId}</Label>
                        <div className="relative"><Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input placeholder="HOSP-001" value={googleDetails.hospitalId}
                            onChange={(e) => setGoogleDetails((p) => ({ ...p, hospitalId: e.target.value }))} className="pl-9" required /></div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>{t.hospitalAddress}</Label>
                      <div className="relative"><MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input placeholder="123 Medical Drive, City" value={googleDetails.hospitalAddress}
                          onChange={(e) => setGoogleDetails((p) => ({ ...p, hospitalAddress: e.target.value }))} className="pl-9" required /></div>
                    </div>
                  </div>
                </div>

                {/* Your Details */}
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">{t.yourDetails}</p>
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>{t.fullName}</Label>
                        <div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input placeholder="Dr. Jane Smith" value={googleDetails.fullName}
                            onChange={(e) => setGoogleDetails((p) => ({ ...p, fullName: e.target.value }))} className="pl-9" required /></div>
                      </div>
                      <div className="space-y-2">
                        <Label>{t.phoneOptional}</Label>
                        <div className="relative"><Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input type="tel" placeholder="+91 9876543210" value={googleDetails.phone}
                            onChange={(e) => setGoogleDetails((p) => ({ ...p, phone: e.target.value }))} className="pl-9" /></div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>{t.yourRole}</Label>
                      <select value={googleDetails.role}
                        onChange={(e) => setGoogleDetails((p) => ({ ...p, role: e.target.value as "hospital_admin" | "medical_staff" }))}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                        <option value="hospital_admin">{t.hospitalAdmin}</option>
                        <option value="medical_staff">{t.medicalStaff}</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Optional Password */}
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-1">{t.setPassword}</p>
                  <p className="text-xs text-muted-foreground mb-3">Optional -- lets you also sign in with email &amp; password in addition to Google.</p>
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label>{t.password}</Label>
                      <div className="relative"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input type={showGooglePass ? "text" : "password"} placeholder={t.minChars}
                          value={googleDetails.password} onChange={(e) => setGoogleDetails((p) => ({ ...p, password: e.target.value }))}
                          className="pl-9 pr-10" />
                        <button type="button" onClick={() => setShowGooglePass(!showGooglePass)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                          {showGooglePass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    {googleDetails.password && (
                      <div className="space-y-2">
                        <Label>{t.confirmPassword}</Label>
                        <div className="relative"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input type={showGoogleConfirm ? "text" : "password"} placeholder="Re-enter password"
                            value={googleDetails.confirmPassword} onChange={(e) => setGoogleDetails((p) => ({ ...p, confirmPassword: e.target.value }))}
                            className="pl-9 pr-10" />
                          <button type="button" onClick={() => setShowGoogleConfirm(!showGoogleConfirm)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                            {showGoogleConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        {googleDetails.confirmPassword && googleDetails.password !== googleDetails.confirmPassword && (
                          <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="w-3 h-3" />{t.passwordsDoNotMatch}</p>
                        )}
                        {googleDetails.confirmPassword && googleDetails.password === googleDetails.confirmPassword && (
                          <p className="text-xs text-green-600 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />{t.passwordsMatch}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? t.completingRegistration : t.completeRegistration}
                </Button>
                <Button type="button" variant="ghost" className="w-full" onClick={() => setGooglePending(null)} disabled={loading}>
                  {t.useDifferentAccount}
                </Button>
              </form>
            </>
          )}

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              {t.alreadyHaveAccount}{" "}
              <Link to="/login" className="text-primary font-medium hover:underline">{t.signInHere}</Link>
            </p>
          </div>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          <Link to="/" className="hover:text-primary">{t.backToHome}</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
